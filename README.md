
# ShadowTrap | AI-Driven SOC Platform

Enterprise-grade cybersecurity security operations center with AI analysis and automated response.

## 📦 How to Download & Clone Locally

To take this codebase from the cloud to your local machine, follow these steps:

### 1. Zip the Codebase (Cloud Terminal)
Open the terminal in this environment and run the following command:
```bash
zip -r shadowtrap-source.zip . -x "node_modules/*" ".next/*" ".git/*"
```

### 2. Download to Local System
Right-click `shadowtrap-source.zip` in the file explorer and select **Download**.

---

## 🛡 Risk Factor Methodology

ShadowTrap assigns risk factors using a weighted heuristic model:

### 1. Alert Severity Mapping
Suricata numerical priorities are mapped to categorical severities in `src/scripts/bridge.py`:
- **Priority 1**: `Critical` (Weight: 1.0)
- **Priority 2**: `High` (Weight: 0.6)
- **Priority 3**: `Medium` (Weight: 0.2)
- **Default**: `Low` (Weight: 0.05)

### 2. Risk Exposure Calculation
The dashboard aggregates the last 100 alerts and calculates a "Risk Exposure" score. Unlike a simple average, this calculation is **front-loaded** toward critical events:
- A single **Critical** alert contributes significantly more to the risk dial than multiple **Low** alerts.
- **Score < 30**: `LOW` risk environment.
- **Score 30-70**: `ELEVATED` risk; requires analyst review.
- **Score > 70**: `CRITICAL` state; implies active breach or heavy reconnaissance.

---

## 🚀 Execution Sequence (Hardware Integration)

### 1. Setup Firebase
- Ensure Firestore is in **Native Mode**.
- Enable **Email/Password** and **Google** Auth in the Firebase Console.
- Place your `serviceAccountKey.json` in `src/scripts/`.

### 2. Start the Virtual Access Point
Broadcast your SSID using `hostapd`.

### 3. Start the ShadowTrap Bridge
Automatically detects interfaces ending in `_ap`.
```bash
sudo python3 src/scripts/bridge.py
```

## 🕸 Deception & Redirection (Honeypots)

### 1. Traffic Redirection
On the AP machine, route traffic from the decoy IP to your local listening ports:
```bash
# Example: Redirecting SSH traffic for Decoy 192.168.200.201
sudo iptables -t nat -A PREROUTING -d 192.168.200.201 -p tcp --dport 22 -j DNAT --to-destination 127.0.0.1:2222
```

### 2. Investigation
When a hit is detected, the **Deception** page will flag the node as `Compromised`. Use the **AI Analysis** page to investigate the attacker's methodology.
