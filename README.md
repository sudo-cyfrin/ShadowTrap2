
# ShadowTrap | AI-Driven SOC Platform

Enterprise-grade cybersecurity security operations center with AI analysis and automated response.

## Hardware Integration (Local AP + Suricata)

To connect your local Access Point and Suricata engine to this dashboard:

1.  **Firebase Setup**:
    *   Download your `serviceAccountKey.json` from the Firebase Console (Project Settings > Service Accounts).
    *   Place it in `src/scripts/`.

2.  **Install Python Dependencies**:
    ```bash
    pip install firebase-admin
    ```

3.  **Run the Bridge**:
    On your local machine (where Suricata is running), navigate to the script folder and run:
    ```bash
    sudo python3 src/scripts/bridge.py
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
