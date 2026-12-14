# Contributing to Demonik Branding & Website

Thanks for helping improve the **Demonik Coop-20** website (`demonik-l4d2.com`)!

> **Looking for in-game help, ban appeals, or custom map suggestions?**  
> Please use our [Discord server](https://discord.gg/wGU8ndUCh7) rather than GitHub Issues — that's where our admins and community handle server support and map requests.

---

## Ways to Contribute

- **Report website bugs:** Broken links, layout glitches, widget errors, or mobile display issues via [GitHub Issues](../../issues/new/choose).
- **Suggest website improvements:** UI polish, copy fixes, or new portal sections via the **Website Suggestion** issue form.
- **Submit a Pull Request:** Fork the repository, make your changes on a focused branch, test locally, and open a PR against `main`.

---

## Repository Structure

```text
site/     Published website root deployed to demonik-l4d2.com
docs/     Repository-only README graphics and Steam Workshop BBCode template
.github/  GitHub Actions workflows and community health files
```

### Website Guidelines

1. **Keep CSS and JS modular:** Place shared styles/scripts in `site/assets/css/` or `site/assets/js/` and page-specific files under `pages/`. Avoid adding new inline `<style>` or `<script>` blocks inside HTML files.
2. **Never break protected live endpoints:** Our live L4D2 game servers and Discord bot depend directly on exact URLs. Do **not** rename, move, or remove:
   - `site/banner.html` & `site/host.jpg` (server `host.txt` & bot banner)
   - `site/motd.html` & `site/motd.jpg` (server `motd.txt`)
   - `site/CNAME` & `site/.nojekyll`
3. **Test locally before opening a PR:** Serve `site/` with a local static server (e.g., `python -m http.server --directory site`) and verify desktop and mobile views have zero broken assets or console errors.

---

## Licensing & Brand Notice

By submitting a contribution, you agree that your **code** changes are licensed under the [MIT License](../LICENSE).  
All **Demonik** names, logos, banners, icons, audio, and artwork remain reserved under our [Brand Notice](../NOTICE).
