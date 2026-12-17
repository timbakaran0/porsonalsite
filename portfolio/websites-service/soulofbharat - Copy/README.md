# Soul of Bharat (soulofbharate) — Cultural & Heritage Tourism Website

> **"Soul of Bharat — Find the India that finds you."**  
> A static tourism website celebrating the heritage, sacred traditions, wildlife, landscapes, food, and living culture of India. Built with semantic HTML5, modern vanilla CSS3, and modular vanilla JavaScript.

---

## 🇮🇳 Project Highlights

- **100% Vanilla Tech Stack**: Pure HTML5, modern CSS3, and ES6+ JavaScript. Zero third-party runtime libraries, frameworks, or npm dependencies.
- **Dedicated Modular Architecture**: Every page features its own dedicated stylesheet (`css/pages/{page}.css`) and dedicated script (`js/pages/{page}.js`) alongside core shared modules.
- **Modern Cultural Design**: Features interactive rotating golden mandalas, ambient glow lights, real-time pulsating landmark radar beacons, glassmorphic quick explorer widgets, cultural arched cards with shimmer sweeps, and accessible dark modals.
- **Local Curated Visuals**: 179 hand-curated local images saved in responsive WebP formats (`1600px`, `800px`, `400px`, and `1200x630` Open Graph cards). Zero external image hotlinking.
- **Subpath-Safe Relative Linking**: Every stylesheet, script, and image uses relative pathing (`./` or `../`), allowing seamless subfolder hosting without broken assets.
- **Full SEO & Structured Data**: Canonical URLs, Open Graph / Twitter Card meta tags, full BreadcrumbList, WebSite, Person, CollectionPage, and ItemList JSON-LD structured schemas.

---

## 📁 Directory Structure

```text
Incredible-India/
├── index.html                   # Modern Cultural Home Page
├── 404.html                     # Custom 404 Not Found Page
├── favicon.svg                  # Saffron & Indigo lotus emblem
├── sitemap.xml                  # XML sitemap with gallery image extensions
├── robots-snippet.txt           # Sitemap reference snippet for root robots.txt
├── BUILD_LOG.md                 # Complete historical build and phase log
├── README.md                    # Project documentation
│
├── [18 Interior Pages]/         # Folder-per-page structure
│   ├── heritage/index.html
│   ├── religious/index.html
│   ├── wildlife/index.html
│   ├── hill-stations/index.html
│   ├── culture-festivals/index.html
│   ├── food/index.html
│   ├── gujarat/index.html
│   ├── rajasthan/index.html
│   ├── kerala/index.html
│   ├── himachal/index.html
│   ├── goa/index.html
│   ├── hidden-gems/index.html
│   ├── destinations/index.html
│   ├── gallery/index.html
│   ├── about/index.html
│   ├── contact/index.html
│   └── photo-credits/index.html
│
├── css/
│   ├── style.css                # Design tokens, base layout, header, footer, utilities
│   └── pages/                   # Dedicated page stylesheets
│       ├── common-page.css      # Interior hero, cultural dividers, 3-photo bands
│       ├── home.css             # Modern hero, mandala, quick explorer, shimmer cards
│       ├── destinations.css     # Search filter bar, active theme & state pills
│       ├── gallery.css          # Masonry grid, filter tabs, hover overlays
│       ├── contact.css          # Contact form styling, status message states
│       └── [page].css           # Dedicated styling per interior page
│
├── js/
│   ├── config.js                # Site constants, base URL, maker profile, form endpoint
│   ├── main.js                  # Header scroll, mobile drawer, scroll reveal, back-to-top
│   ├── gallery.js               # Fullscreen accessible modal lightbox (WCAG compliant)
│   └── pages/                   # Dedicated page ES6 scripts
│       ├── home.js              # Hero slideshow, live landmark sync, explorer, counter
│       ├── destinations.js      # Debounced search (150ms), multi-theme/state filtering
│       ├── gallery.js           # Gallery filter tabs and responsive layout toggle
│       ├── contact.js           # Form validation, honeypot spam guard, mailto fallback
│       └── [page].js            # Dedicated scripts per interior page
│
├── images/                      # Responsive local WebP assets
│   ├── hero/                    # Hero banners
│   ├── categories/              # Heritage, religious, wildlife, hill-stations, food, culture
│   ├── states/                  # Gujarat, Rajasthan, Kerala, Himachal Pradesh, Goa
│   ├── extras/                  # Beaches, wellness, India general
│   └── og/                      # 1200x630 Open Graph sharing images
│
└── scripts/                     # Python build & automation tools (dev only)
    ├── build_all_pages.py       # Rebuilds all 19 HTML pages, sitemap, and configs
    ├── link_check.py            # Validates 0 broken links, 0 leading slashes, all images
    └── download_images.py       # Image downloader, validator, and WebP converter
```

---

## 🚀 Local Development & Preview

Because the site is designed to live under the sub-path `/website/Incredible-India/`, local testing must simulate the same sub-path to verify all relative links:

1. Open your terminal in the directory containing this project.
2. Serve the **parent directory** using Python:
   ```bash
   py -m http.server -d .. 8080
   # or
   python3 -m http.server --directory .. 8080
   ```
3. Open your browser and navigate to:
   ```text
   http://localhost:8080/Incredible-India/
   ```

---

## 🌐 Production Deployment

### Base URL
- **Production URL**: `https://timbakaran.in/website/Incredible-India/`

### Subpath Rules
- **Internal Paths**: Every link, stylesheet, script, and image must use a relative path (`./` at root, `../` inside subfolders). Never use a root-relative leading slash (`/path`) for internal files.
- **Canonical & Meta**: All canonical URLs, Open Graph images, Twitter card links, and JSON-LD structured data use absolute production URLs starting with `https://timbakaran.in/website/Incredible-India/`.

### Sitemap & Robots.txt Setup
1. A complete XML sitemap with Google Image extension entries is generated at:
   `https://timbakaran.in/website/Incredible-India/sitemap.xml`
2. Since robots.txt is only obeyed when served from the root domain (`timbakaran.in/robots.txt`), copy the line from `robots-snippet.txt` and append it to your root `robots.txt`:
   ```text
   Sitemap: https://timbakaran.in/website/Incredible-India/sitemap.xml
   ```

---

## ✉️ Contact Form Configuration

- The contact form is located at `/contact/`.
- It includes client-side validation, honeypot anti-spam protection (`website_hp`), and a mailto fallback.
- To connect a live backend endpoint (such as Formspree, Basin, or your own serverless function), update `FORM_ENDPOINT` in `js/config.js`:
  ```javascript
  const SITE_CONFIG = {
    // ...
    FORM_ENDPOINT: 'https://formspree.io/f/YOUR_FORM_ID', // Replace with your endpoint
  };
  ```

---

## 🛠️ Verification & Maintenance

To test all links, images, and relative paths across all 19 pages:
```bash
py scripts/link_check.py
```
Output:
```text
==================================================
VERIFICATION RESULTS:
Total HTML files checked: 19
Total links checked: 1191
Total images checked: 555
Total errors found: 0
==================================================
ALL CHECKS PASSED: 0 broken links, 0 leading slashes, 0 missing images!
```

---

## 👤 Maker Information

- **Creator**: Karan Timba
- **Email**: [connect@timbakaran.in](mailto:connect@timbakaran.in)
- **WhatsApp**: [+91 94287 52122](https://wa.me/919428752122)
- **Website**: [timbakaran.in](https://timbakaran.in)
- **Location**: Surat, Gujarat, India
- **Social Profiles**:
  - GitHub: [timbakaran0](https://github.com/timbakaran0)
  - LinkedIn: [karantimba](https://www.linkedin.com/in/karantimba/)
  - X / Twitter: [@TimbaKaran007](https://x.com/TimbaKaran007)
  - Instagram: [@timba_karan_0077](https://www.instagram.com/timba_karan_0077/)

---

*Designed and engineered with pride for Incredible India ✦ अतुल्य भारत.*
