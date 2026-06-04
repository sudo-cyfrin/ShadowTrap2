
# ShadowTrap | AI-Driven SOC Platform

Enterprise-grade cybersecurity security operations center with AI analysis and automated response.

## 💰 Cost & Billing (Development Mode)
This prototype is designed to run on **Free Tiers**:
- **Firebase**: Stay on the **Spark (Free) Plan**. Do not upgrade to "Blaze" unless you exceed 50,000 Firestore reads/day.
- **Gemini AI**: Uses the `google-genai` plugin which provides a free-of-charge tier for developers (subject to rate limits).
- **Local Scripts**: The Python bridge and Suricata incur no service costs as they run locally.

### How to check Gemini Billing Status
To verify if you are using the free tier or a paid plan for Gemini:
1.  **Go to [Google AI Studio](https://aistudio.google.com/)**.
2.  Click on **"Plan & Billing"** in the sidebar.
3.  **Free Tier**: If you haven't attached a credit card or explicitly enabled "Pay-as-you-go", you are on the **Free of charge** tier. 
    *   *Note*: In the free tier, Google may use your inputs and outputs to improve their models.
4.  **Rate Limits**: You can view your current usage limits (RPM - Requests Per Minute) in the **"Usage"** tab. Gemini 2.5 Flash has a generous free limit for development.

## 🚀 Execution Sequence (Hardware Integration)

To get your local setup talking to the cloud dashboard, follow these steps in order:

### 1. Setup Firebase Database (One-time only)
The dashboard requires a live Firestore database.
1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Select your project.
3.  In the left sidebar, click **Firestore Database**.
4.  Click **Create database**.
5.  **Crucial Choices**:
    *   **Edition**: Select **Standard**.
    *   **Mode**: Select **Native Mode** (Required for Firebase SDKs).
    *   **Security**: Start in **Production mode** (We have provided rules in `firestore.rules`).
    *   **Location**: Pick the region closest to you.

### 2. Start the Virtual Access Point
Run your AP setup script. This creates the `192.168.200.0/24` network and the NFQUEUE routing.
```bash
sudo python3 your_ap_script.py
```

### 3. Start the Suricata IDS/IPS
Launch Suricata in NFQUEUE mode. It will now start inspecting packets from your AP and writing to `/var/log/suricata/eve.json`.
```bash
sudo suricata -c /etc/suricata/suricata.yaml -q 0 -v
```

### 4. Start the ShadowTrap Bridge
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

## 🛑 Troubleshooting 404/403 Errors

If you see a `404` or `PERMISSION_DENIED` error when running the bridge:
- **404 Database not found**: You enabled the API but didn't click "Create Database" in the Firestore tab of the Firebase Console. Ensure you chose **Native Mode**.
- **403 API Disabled**: Follow the link in the error message to enable the "Cloud Firestore API" in Google Cloud Console.

## Dashboard Features

- **Real-time Threat Feed**: Instant alerts from your Suricata inline engine.
- **Network Topology**: Visual map of devices connected to your virtual AP.
- **AI Analysis**: Chat with an AI SOC analyst to investigate specific alerts.
- **Device Management**: View DHCP leases and suspicious activity markers.

## Development

```bash
npm run dev
```
