
#!/usr/bin/env python3
import json
import time
import os
import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime

# ==========================================
# CONFIGURATION
# ==========================================
# Path to Suricata's eve.json log file
EVE_PATH = "/var/log/suricata/eve.json"
# Path to dnsmasq leases (default for many AP setups)
LEASES_PATH = "/var/lib/misc/dnsmasq.leases"
# Path to your Firebase service account key
SERVICE_ACCOUNT_KEY = os.path.join(os.path.dirname(__file__), "serviceAccountKey.json")

if not os.path.exists(SERVICE_ACCOUNT_KEY):
    print(f"[-] Error: {SERVICE_ACCOUNT_KEY} not found.")
    print("[*] Please download your service account key from Firebase and place it in src/scripts/")
    exit(1)

# Initialize Firebase
cred = credentials.Certificate(SERVICE_ACCOUNT_KEY)
firebase_admin.initialize_app(cred)
db = firestore.client()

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
    # Suricata: 1 = High, 2 = Medium, 3 = Low, 4 = Info
    if suricata_severity == 1: return "Critical"
    if suricata_severity == 2: return "High"
    if suricata_severity == 3: return "Medium"
    return "Low"

def push_alert(data):
    """Pushes a Suricata alert to Firestore."""
    try:
        alert = data.get("alert", {})
        doc_data = {
            "timestamp": data.get("timestamp"),
            "src_ip": data.get("src_ip"),
            "dest_ip": data.get("dest_ip"),
            "event_type": data.get("event_type", "alert"),
            "severity": map_severity(alert.get("severity", 3)),
            "signature": alert.get("signature", "Generic Attack Pattern"),
            "status": "Blocked" if data.get("action") == "blocked" else "Logged"
        }
        db.collection('alerts').add(doc_data)
        print(f"[!] ALERT UPLOADED: {doc_data['signature']} from {doc_data['src_ip']}")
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
                    "last_seen": datetime.utcnow().isoformat() + "Z",
                    "status": "online"
                }, merge=True)
        print(f"[*] Synced {len(lines)} active DHCP leases to Cloud.")
    except Exception as e:
        print(f"[-] Error updating devices: {e}")

def main():
    print("\n" + "="*40)
    print("   SHADOWTRAP CLOUD BRIDGE ACTIVE   ")
    print("="*40 + "\n")
    
    # Set AP Status to Live
    db.collection('system').document('status').set({
        "ap_active": True,
        "ids_active": True,
        "last_heartbeat": datetime.utcnow().isoformat() + "Z",
        "ssid": "Neo-AP", 
        "interface": "wlan0_ap"
    }, merge=True)

    last_device_sync = 0
    
    try:
        for line in tail_f(EVE_PATH):
            try:
                data = json.loads(line)
                
                # Push alerts instantly
                if data.get("event_type") == "alert":
                    push_alert(data)
                
                # Sync devices and heartbeat every 30 seconds
                if time.time() - last_device_sync > 30:
                    update_devices()
                    db.collection('system').document('status').update({
                        "last_heartbeat": datetime.utcnow().isoformat() + "Z",
                        "ap_active": True
                    })
                    last_device_sync = time.time()
                    
            except json.JSONDecodeError:
                continue
    except KeyboardInterrupt:
        print("\n[!] Stopping Bridge...")
        db.collection('system').document('status').update({"ap_active": False})

if __name__ == "__main__":
    main()
