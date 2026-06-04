
# ShadowTrap | AI-Driven SOC Platform

Enterprise-grade cybersecurity security operations center with AI analysis and automated response.

## 🚀 Execution Sequence (Hardware Integration)

To get your local setup talking to the cloud dashboard, follow these steps in order:

### 1. Start the Virtual Access Point
Run your AP setup script. This creates the `192.168.200.0/24` network and the NFQUEUE routing.
```bash
sudo python3 your_ap_script.py
```

### 2. Start the Suricata IDS/IPS
Launch Suricata in NFQUEUE mode. It will now start inspecting packets from your AP and writing to `/var/log/suricata/eve.json`.
```bash
sudo suricata -c /etc/suricata/suricata.yaml -q 0 -v
```

### 3. Start the ShadowTrap Bridge
Now, run the bridge script to sync everything to your Firebase dashboard.
```bash
# Make sure your serviceAccountKey.json is in src/scripts/
sudo python3 src/scripts/bridge.py
```

## 🛠 Prerequisites

1.  **Firebase Setup**:
    *   Download your `serviceAccountKey.json` from the Firebase Console (Project Settings > Service Accounts).
    *   Place it in `src/scripts/`.

2.  **Install Python Dependencies**:
    ```bash
    pip install firebase-admin
    ```

## Dashboard Features

- **Real-time Threat Feed**: Instant alerts from your Suricata inline engine.
- **Network Topology**: Visual map of devices connected to your virtual AP.
- **AI Analysis**: Chat with an AI SOC analyst to investigate specific alerts.
- **Device Management**: View DHCP leases and suspicious activity markers.

## Development

```bash
npm run dev
```
