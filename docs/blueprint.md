# **App Name**: ShadowTrap

## Core Features:

- Command Hub & Bento Dashboard: A centralized bento-grid interface featuring real-time risk scoring, animated network topology graphs, and interactive alert center cards.
- AI Copilot & Incident Summary Tool: A conversational security analyst tool that uses LLM reasoning to summarize incident root causes, map to MITRE ATT&CK, and recommend specific remediation steps.
- Real-time Threat Ingestion Feed: A live-updating event stream processing logs from Sysmon, Suricata, and Honeypots using Firestore and Realtime Database for instant synchronization.
- Detection Engine & Behavioral Analysis: A correlation ruleset interface that tracks triggered alerts across signature-based and behavioral categories with visual severity heatmaps.
- Automated Response Playbooks: One-click orchestration for security actions like host isolation or credential resets, featuring execution logs and status tracking.
- Deception Asset Monitoring: Interactive tracking of honeypots and decoy servers with a geographic attack map showing attacker origin and session recording highlights.
- Role-Based Access Identity: Secure enterprise authentication supporting Google SSO and specialized analyst roles integrated with Firebase Auth.

## Style Guidelines:

- Primary color: Vibrant Electric Blue (#00A3FF) representing tactical precision and connectivity.
- Background color: Deep Void Navy (#090C0F), desaturated and extremely dark to allow glassmorphic panels and glowing alerts to pop.
- Accent color: Deep Indigo-Cobalt (#3E54FF) for secondary interactive elements, providing a sophisticated analogous transition from the primary blue.
- Headline font: 'Space Grotesk' for a computerized, scientific, and futuristic feel. Body font: 'Inter' for high legibility in dense security logs and tabular data.
- Line-style Lucide icons with subtle cyan outer glows, mirroring the 'glassmorphism' aesthetic of the panels.
- Modular bento-grid system for dashboard widgets, emphasizing hierarchy through varying card sizes and depth-inducing shadows.
- Framer Motion transitions for terminal-style typing effects on AI insights and spring-physics for the risk score gauge updates.