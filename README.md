# Demonik Coop-20

[![Website](https://img.shields.io/badge/Website-demonik--l4d2.com-e50914?style=for-the-badge)](https://demonik-l4d2.com)
[![Discord](https://img.shields.io/badge/Discord-Join%20Community-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/wGU8ndUCh7)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

Official GitHub Pages site (`demonik-l4d2.com`) and Left 4 Dead 2 in-game MOTD / host banner assets for the **Demonik Coop-20** community.

---

## Repository Structure

```text
Branding/
├── .github/workflows/update-copyright.yml                 # Yearly copyright auto-updater (Jan 1)
├── index.html, discord.html, maps.html, stats.html, ...   # Public website pages
├── banner.html                                            # L4D2 server host banner (/left4dead2/host.txt)
├── motd.html                                              # L4D2 server MOTD page (/left4dead2/motd.txt)
├── host.jpg                                               # Host banner image (605x121) & bot icon
├── motd.jpg                                               # MOTD / site background image (1920x1080)
├── favicon.ico                                            # Root browser favicon
├── CNAME                                                  # Custom domain: demonik-l4d2.com
├── assets/
│   ├── audio/mega_mob_incoming.wav                        # Easter egg horde sound
│   ├── icons/                                             # PNG favicons & Apple touch icon
│   ├── img/discord-banner.jpg                             # OpenGraph / Discord share preview (1200x630)
│   └── js/easteregg.js                                    # Konami-code easter egg script
└── templates/
    └── steam-workshop-collection.bbcode.txt               # Steam Workshop collection BBCode template
```

---

## Updating L4D2 Server Banners

The game server points directly to root URLs (`http://demonik-l4d2.com/banner.html` and `http://demonik-l4d2.com/motd.html`):

- **`host.jpg`** (`605×121` JPEG) — keep exact filename and path at root (`banner.html` and Coach Bot reference it).
- **`motd.jpg`** (`1920×1080` JPEG) — keep exact filename and path at root (`motd.html` and site backgrounds reference it; keep compressed under ~1 MB for fast in-game loading).

---

© 2026 Demonik Coop-20 — MIT License.
