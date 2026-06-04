
#!/usr/bin/env python3
import json
import time
import os
import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime, timezone

# ==========================================
# CONFIGURATION
# ==========================================
# Path to Suricata's eve.json log file
EVE_PATH = "/var/log/suricata/eve.json"
# Path to dnsmasq leases (default for many AP setups)
LEASES_PATH = "/var/lib/misc/dnsmasq.leases"
# Path to your Firebase service account key
SERVICE_ACCOUNT_KEY = os.path.join(os.path.dirname(__file__), "serviceAccountKey.json")

# Deduplication cache: {(signature, src, dest): last_timestamp}
alert_cache = {}
DEDUPLICATION_WINDOW = 10  # Seconds to ignore duplicate alerts

if not os.path.exists(SERVICE_ACCOUNT_KEY):
    print(f"[-] Error: {SERVICE_ACCOUNT_KEY} not found.")
    print("[*] Please download your service account key from Firebase and place it in src/scripts/")
    exit(1)

# Initialize Firebase
try:
    cred = credentials.Certificate(SERVICE_ACCOUNT_KEY)
    firebase_admin.initialize_app(cred)
    db = firestore.client()
except Exception as e:
    print(f"[-] Failed to initialize Firebase: {e}")
    exit(1)

def tail_f(file_path):
    """Generator that yields new lines from a file, waiting for it to be created if necessary."""
    print(f"[*] Waiting for Suricata log file at {file_path}...")
    while not os.path.exists(file_path):
        time.sleep(1)
        
    file = open(file_path, 'r')
    file.seek(0, os.SEEK_END)
    print(f"[+] Now tailing {file_path}")
    while True:
        line = file.readline()
        if not line:
            time.sleep(0.1)
            continue
        yield line

def map_severity(suricata_severity):
    """Maps Suricata numerical severity to ShadowTrap categories."""
    # Suricata: 1 = High/Critical, 2 = Medium, 3 = Low
    if suricata_severity == 1: return "Critical"
    if suricata_severity == 2: return "High"
    if suricata_severity == 3: return "Medium"
    return "Low"

def push_alert(data):
    """Pushes a Suricata alert to Firestore with deduplication."""
    try:
        alert = data.get("alert", {})
        signature = alert.get("signature", "Generic Attack Pattern")
        src_ip = data.get("src_ip")
        dest_ip = data.get("dest_ip")
        
        # Deduplication Logic
        cache_key = (signature, src_ip, dest_ip)
        now = time.time()
        
        if cache_key in alert_cache:
            if now - alert_cache[cache_key] < DEDUPLICATION_WINDOW:
                # Still in the silent window for this specific alert pair
                return
        
        alert_cache[cache_key] = now
        
        doc_data = {
            "timestamp": data.get("timestamp"),
            "src_ip": src_ip,
            "dest_ip": dest_ip,
            "event_type": data.get("event_type", "alert"),
            "severity": map_severity(alert.get("severity", 3)),
            "signature": signature,
            "status": "Blocked" if data.get("action") == "blocked" else "Logged"
        }
        
        db.collection('alerts').add(doc_data)
        print(f"[!] ALERT UPLOADED: {doc_data['signature']} from {doc_data['src_ip']}")
        
        # Periodic cache cleanup (keep memory low)
        if len(alert_cache) > 1000:
            expired = [k for k, v in alert_cache.items() if now - v > DEDUPLICATION_WINDOW]
            for k in expired: del alert_cache[k]
            
    except Exception as e:
        print(f"[-] Error pushing alert: {e}")

def update_devices():
    """Reads DHCP leases and syncs connected devices to Firestore."""
    try:
        if not os.path.exists(LEASES_PATH):
            return
            
        with open(LEASES_PATH, 'r') as f:
            lines = f.readlines()
            
        for line in lines:
            parts = line.strip().split()
            if len(parts) >= 4:
                # Format: expiry_time mac ip hostname client_id
                mac = parts[1]
                ip = parts[2]
                hostname = parts[3]
                
                doc_id = mac.replace(":", "")
                db.collection('devices').document(doc_id).set({
                    "id": doc_id,
                    "ip": ip,
                    "mac": mac,
                    "hostname": hostname,
                    "last_seen": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                    "status": "online"
                }, merge=True)
        if lines:
            print(f"[*] Synced {len(lines)} active DHCP leases to Cloud.")
    except Exception as e:
        print(f"[-] Error updating devices: {e}")

def main():
    print("\n" + "="*40)
    print("   SHADOWTRAP CLOUD BRIDGE ACTIVE   ")
    print("="*40 + "\n")
    
    try:
        # Set AP Status to Live using UTC aware objects
        db.collection('system').document('status').set({
            "ap_active": True,
            "ids_active": True,
            "last_heartbeat": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
            "ssid": "Neo-AP", 
            "interface": "wlan0_ap"
        }, merge=True)
    except Exception as e:
        print(f"[-] CRITICAL ERROR: Could not connect to Firestore. {e}")
        if "PERMISSION_DENIED" in str(e) and "Cloud Firestore API" in str(e):
            print("\n[!] ACTION REQUIRED: You must enable the Cloud Firestore API in the Google Cloud Console.")
            print("[*] Link: https://console.developers.google.com/apis/api/firestore.googleapis.com/overview")
        return

    last_device_sync = 0
    
    try:
        for line in tail_f(EVE_PATH):
            try:
                data = json.loads(line)
                
                # Push alerts instantly (filtered by event_type)
                if data.get("event_type") == "alert":
                    push_alert(data)
                
                # Sync devices and heartbeat every 30 seconds
                if time.time() - last_device_sync > 30:
                    update_devices()
                    db.collection('system').document('status').update({
                        "last_heartbeat": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                        "ap_active": True
                    })
                    last_device_sync = time.time()
                    
            except json.JSONDecodeError:
                continue
    except KeyboardInterrupt:
        print("\n[!] Stopping Bridge...")
        try:
            db.collection('system').document('status').update({"ap_active": False})
        except:
            pass

if __name__ == "__main__":
    main()
