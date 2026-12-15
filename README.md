# TianLiao.me · V24 review candidate

This is the public frontend for review. It has no deployment authority. Keep the original hosted project, authentication, private area, production feeds, scheduled tasks, database bindings and domain intact.

- The complete V24 source ZIP is self-contained. Use the local build below.
- The GitHub review branch carries the changed text files only. Media, the original export, generated pages, customer data, logs and production configuration stay out of the branch. From a branch checkout, run the following once to create a full working tree from the owner's original public ZIP. The script checks both the exact input archive and every output file. It never overwrites a directory or downloads content.

      python3 scripts/restore-baseline.py /path/to/TianLiao-Public-Source-2026-12-14.zip ../v24-preview
      cd ../v24-preview

- Keep SHA256SUMS as immutable evidence from the original ZIP. In the complete V24 directory, verify SHA256SUMS.v24. D22 and d22 used to collide on macOS. The second source is now stored under public/read/collection-guide-source. The original keys, bookmark format and distinct English addresses remain intact.
- Indexing is restricted to four landing pages plus explicitly approved eligible IDs in search-approvals.json. Use contact.json for approved public channels only.
- Python 3.11+ and Node 22+ are required. For an alternate CJK font collection, set TL_FONT and TL_FONT_INDEX. The Noto default uses face 2. Check the local font collection before changing this.
- Optional offline DOM checks use jsdom 27.4.0. Install it in the working directory with npm install --no-save --no-package-lock jsdom@27.4.0. Run node scripts/dom-qa.cjs, node scripts/interaction-qa.cjs and node scripts/http-audit.mjs. The latter uses real Node HTTP parsing with in-memory streams. Browser measurements are separate.
- Build logs and browser artifacts stay in ignored directories. A passing development build does not certify a production deployment.

## Run locally / 本地运行

Use Node.js 22+, Python 3.11+ and Noto Sans CJK (on Debian, fonts-noto-cjk). The default font path is /usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc. If necessary, set TL_FONT to the equivalent font collection. On Windows, WSL is recommended.

    python3 -m venv .venv
    . .venv/bin/activate
    python3 -m pip install -r requirements.txt
    npm run build
    npm test
    npm run dev

Visit http://127.0.0.1:5173/ in your browser. This preview serves only built web assets. A fresh build never needs a password or a deployment account. To iterate quickly, python3 scripts/build.py --quick omits regenerated QR and sharing images. Run the full build before testing. Scan codes lead to the official site.

## Where to edit / 修改位置

- registry.json is the publication registry. Preserve id values to keep existing favorites and legacy URLs. The slug field selects the published reader path. Use a unique lowercase English slug and indicate data_type, public or example.
- public/ contains original page templates, local tools and licensed dependencies. public/read/ uses the stable IDs internally. scripts/routes.py maps them at build time. Update the authoritative registry before editing old template data. public/data/ contains the site's two public example feed files for offline development. They are static and may be stale.
- scripts/build.py, pages.py, centers.py, edition.py, labels.py, finishing.py and seo.py render page content. Append a change note to finishing.py. Contact placeholders live in contact.json. Leave them empty in shared copies.
- design/v2, design/v3 and design/translations.json define branding and bilingual labels. Research citations live in citations.json. Keep the original publication links.
- worker/index.js is a local public-route simulator with 301s. The production server, databases, accounts, scheduling and access control are deliberately outside this export. worker/live.js includes only public feed processing. The hosting manifest is a non-deployable template. The local Private link returns 403.
- tests/ covers the public simulator, calculations, PDF processing and local tools. Changes to server-only behavior require separate verification in the authorized project.
- Start by reading NEXT-AI.txt. Check any changes against the current deployment before proposing a patch. The copy does not track future releases. Logos, articles and included third-party software retain their respective rights and attributions.


## Verification and release

Run the HTTP and DOM scripts first, then run python3 scripts/export-audit.py to create CSVs. Pass a preserved baseline rendered directory as the optional argument for original image descriptions. To obtain browser evidence install Playwright 1.60 and Lighthouse 13 alongside jsdom, install Chromium, start npm run dev, and use node scripts/browser-qa.mjs. Run node scripts/lighthouse-qa.mjs preview with Lighthouse on PATH. The other supported capture phases are baseline and released. Use released only after the hosted project has been verified as updated. The local scripts never authorize publication.

For production integration compare all public templates, scripts, registry, UI, assets and tests against the current complete production checkout. Port the reviewed public logic, keep the protected handlers and dynamic data infrastructure, then test a controlled preview. Never deploy this local simulator or its hosting placeholder. Keep the original version and a server-side restore point available until all release checks pass.
