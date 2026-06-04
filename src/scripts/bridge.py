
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

def get_ap_interface():
    """Detects the AP interface by looking for one ending in '_ap'."""
    try:
        # Scan /sys/class/net for available network interfaces
        interfaces = os.listdir('/sys/class/net/')
        for iface in interfaces:
            if iface.endswith('_ap'):
                print(f"[+] Detected AP Interface: {iface}")
                return iface
    except Exception as e:
        print(f"[-] Error scanning interfaces: {e}")
    return "unknown"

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
    if suricata_severity == 1: return "Critical"
    if suricata_severity == 2: return "High"
    if suricata_severity == 3: return "Medium"
    return "Low"

def check_honeypot_hit(data):
    """Checks if the destination IP is a registered honeypot and updates Firestore."""
    try:
        dest_ip = data.get("dest_ip")
        if not dest_ip: return
        
        # Query Firestore for a honeypot with this IP
        honeypots = db.collection('honeypots').where('ip', '==', dest_ip).limit(1).stream()
        
        for hp in honeypots:
            hp_id = hp.id
            db.collection('honeypots').document(hp_id).update({
                'hits': firestore.Increment(1),
                'last_hit': datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                'status': 'Compromised'
            })
            print(f"[!] HONEYPOT HIT DETECTED: {dest_ip} is under engagement!")
            
    except Exception as e:
        print(f"[-] Error updating honeypot hits: {e}")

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
        
        # Check for honeypot hits
        check_honeypot_hit(data)
        
        if len(alert_cache) > 1000:
            expired = [k for k, v in alert_cache.items() if now - v > DEDUPLICATION_WINDOW]
            for k in expired: del alert_cache[k]
            
    except Exception as e:
        print(f"[-] Error pushing alert: {e}")

def update_devices():
    """Reads DHCP leases and syncs connected devices to Firestore."""
    try:
        if not os.path.exists(LEASES_PATH): return
        with open(LEASES_PATH, 'r') as f:
            lines = f.readlines()
            
        for line in lines:
            parts = line.strip().split()
            if len(parts) >= 4:
                mac, ip, hostname = parts[1], parts[2], parts[3]
                doc_id = mac.replace(":", "")
                db.collection('devices').document(doc_id).set({
                    "id": doc_id,
                    "ip": ip,
                    "mac": mac,
                    "hostname": hostname,
                    "last_seen": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                    "status": "online"
                }, merge=True)
    except Exception as e:
        print(f"[-] Error updating devices: {e}")

def main():
    print("\n" + "="*40)
    print("   SHADOWTRAP CLOUD BRIDGE ACTIVE   ")
    print("="*40 + "\n")
    
    ap_interface = get_ap_interface()
    
    try:
        db.collection('system').document('status').set({
            "ap_active": True,
            "ids_active": True,
            "last_heartbeat": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
            "ssid": "Neo-AP", 
            "interface": ap_interface
        }, merge=True)
    except Exception as e:
        print(f"[-] CRITICAL ERROR: Could not connect to Firestore. {e}")
        return

    last_device_sync = 0
    for line in tail_f(EVE_PATH):
        try:
            data = json.loads(line)
            if data.get("event_type") == "alert":
                push_alert(data)
            
            if time.time() - last_device_sync > 30:
                update_devices()
                db.collection('system').document('status').update({
                    "last_heartbeat": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
                })
                last_device_sync = time.time()
        except json.JSONDecodeError: continue

if __name__ == "__main__":
    main()
