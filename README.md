# WalkBuddy — Pet Supplies Showcase

A bilingual (English / 中文) static product showcase site for WalkBuddy pet supplies, deployed via GitHub Pages.

## Local preview

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Structure

- `index.html` — page structure
- `assets/css/style.css` — styles
- `assets/js/data.js` — product data (generated from source folders)
- `assets/js/i18n.js` — EN / 中文 translations
- `assets/js/app.js` — rendering, language switch, modal, WhatsApp links
- `assets/img/` — optimized product images
- `.nojekyll` — tells GitHub Pages not to run Jekyll

## Updating content

- **WhatsApp number**: edit `WA_NUMBER` in `assets/js/app.js` (digits only, with country code). Also update the display text `contactPhone` and `contact-content` if needed.
- **Products / images**: regenerate `assets/js/data.js` and `assets/img/` with `prepare_assets.py`, then re-upload.
