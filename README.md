
# ShadowTrap | AI-Driven SOC Platform

Enterprise-grade cybersecurity security operations center with AI analysis and automated response.

## 💰 Cost & Billing (Development Mode)
This prototype is designed to run on **Free Tiers**:
- **Firebase**: Stay on the **Spark (Free) Plan**. (50k reads/20k writes daily).
- **Gemini AI**: Uses Gemini 2.5 Flash via Google AI Studio (Free tier with RPM limits).

## 🚀 Execution Sequence (Hardware Integration)

### 1. Setup Firebase Database
- Ensure Firestore is in **Native Mode**.
- Apply the rules provided in `firestore.rules`.
- Download your `serviceAccountKey.json` from Firebase Settings > Service Accounts and place it in `src/scripts/`.

### 2. Start the Virtual Access Point
Run your local AP script to start broadcasting the SSID:
```bash
sudo python3 your_ap_script.py
```

### 3. Start the ShadowTrap Bridge
This script syncs Suricata logs and connected devices to the cloud in real-time.
```bash
sudo python3 src/scripts/bridge.py
```

## 🕸 Deception & Redirection (Honeypots)

To make your honeypots work, you must redirect traffic targeting decoy IPs to your local listening services.

### 1. Deployment
Use the **Deception** page in the dashboard to "deploy" a decoy. Note the IP assigned (e.g., `192.168.200.201`).

### 2. Traffic Redirection (The "Real" Setup)
On the machine running the AP, use `iptables` to route traffic from the decoy IP to a local port where a service (or just a logger) is listening.

**Example: Redirecting SSH traffic (Port 22) on a decoy IP to a local port (e.g., 2222)**
```bash
# 1. Enable IP Forwarding
sudo sysctl -w net.ipv4.ip_forward=1

# 2. Redirect traffic from the decoy IP to localhost:2222
sudo iptables -t nat -A PREROUTING -d 192.168.200.201 -p tcp --dport 22 -j DNAT --to-destination 127.0.0.1:2222

# 3. Ensure the return traffic is handled (Masquerading)
sudo iptables -t nat -A POSTROUTING -j MASQUERADE
```

### 3. Seeing What's Happening
- **Logs**: Suricata is monitoring the interface. Any connection to the decoy IP triggers a "Signature" alert in `eve.json`.
- **Bridge**: The `bridge.py` sees the alert for the decoy destination IP and updates the hit counter in Firestore.
- **AI Analysis**: Go to the **AI Analysis** page in the dashboard. The AI will see the raw packet logs from the honeypot and provide a "Threat Assessment" of the attacker's behavior.

## 🤖 AI Investigation (Gemini 2.5 Flash)
The **AI Analysis** page uses Gemini 2.5 Flash to correlate Suricata logs.
- **Markdown Support**: Analysis reports are rendered with proper formatting (bolding, tables, code blocks).
- **Monitoring**: Visit [Google AI Studio](https://aistudio.google.com/) to monitor your API usage and rate limits.

## 🛠 Prerequisites
1. **Python Dependencies**: `pip install firebase-admin`
2. **Service Account**: `src/scripts/serviceAccountKey.json` is required for the bridge.
3. **Suricata**: Must be running and generating `eve.json`.
