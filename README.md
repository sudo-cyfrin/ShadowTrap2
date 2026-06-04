
# ShadowTrap | AI-Driven SOC Platform

Enterprise-grade cybersecurity security operations center with AI analysis and automated response.

## 💰 Cost & Billing (Development Mode)
This prototype is designed to run on **Free Tiers**:
- **Firebase**: Stay on the **Spark (Free) Plan**.
- **Gemini AI**: Uses Gemini 2.5 Flash via Google AI Studio (Free tier).

## 🚀 Execution Sequence (Hardware Integration)

### 1. Setup Firebase Database
Ensure Firestore is in **Native Mode** and rules are applied.

### 2. Start the Virtual Access Point
```bash
sudo python3 your_ap_script.py
```

### 3. Start the ShadowTrap Bridge
```bash
sudo python3 src/scripts/bridge.py
```

## 🕸 Deception & Redirection (How to check hits)

To make your honeypots work, you must redirect traffic targeting decoy IPs to your local listening services.

### 1. Verification of Redirection
Use `iptables` to route traffic from your AP network to a specific honeypot listener.
Example: Redirecting all SSH traffic on the decoy IP `192.168.200.201` to a local port.

```bash
# Redirect decoy SSH traffic to a local logging service on port 2222
sudo iptables -t nat -A PREROUTING -d 192.168.200.201 -p tcp --dport 22 -j DNAT --to-destination 127.0.0.1:2222
```

### 2. Checking for Hits
- **Dashboard**: The hit counter on the **Deception** page will increment automatically if Suricata generates an alert for that IP.
- **Local Logs**: Monitor Suricata's alert stream in real-time:
  ```bash
  tail -f /var/log/suricata/eve.json | jq 'select(.event_type=="alert")'
  ```
- **TCPDump**: Verify traffic is actually hitting the decoy IP:
  ```bash
  sudo tcpdump -i any dst 192.168.200.201
  ```

### 3. Simulation (Testing the UI)
If you don't have an attacker handy, use the **"Simulate Hit"** button on the Deception page. This bypasses the hardware and updates Firestore directly to verify the dashboard's real-time response.

## 🛠 Prerequisites
1. **Python Dependencies**: `pip install firebase-admin`
2. **Service Account**: Place `serviceAccountKey.json` in `src/scripts/`.
