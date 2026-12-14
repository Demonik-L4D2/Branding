# Security Policy

## Supported Versions

Only the live website served from the `main` branch (`https://demonik-l4d2.com`) is currently supported:

| Target | Supported |
| :--- | :---: |
| `main` (`https://demonik-l4d2.com`) | Yes |
| Older commits / forks | No |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub Issues or Pull Requests.**

If you discover a security issue in the Demonik website or repository configuration, please report it privately using one of the following channels:

1. **GitHub Private Vulnerability Reporting:** Submit a private report via the repository's **Security → Advisories** tab (if enabled).
2. **Discord (Private DM):** Join our [Discord server](https://discord.gg/wGU8ndUCh7) and privately message an **Administrator**.

Please include:
- The affected page URL or file path
- A clear description and steps to reproduce
- Any proof-of-concept or impact assessment

We will acknowledge your report as soon as possible and coordinate a fix before any public disclosure.

---

## Scope

**In scope:**
- Cross-site scripting (XSS), DOM injection, or unsafe third-party script behavior on `demonik-l4d2.com`
- GitHub Pages / GitHub Actions workflow misconfigurations or accidental secret exposure

**Out of scope:**
- Denial-of-service (DDoS) or automated traffic flooding
- Social engineering or phishing against community members
- Third-party platforms themselves (Discord, Steam, Firebase, GitHub)
