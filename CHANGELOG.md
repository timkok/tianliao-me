# Maintaining the public changelog

1. Append one approved public change to `entries` in `scripts/finishing.py`. Each tuple contains the New York ISO date, original Chinese sentence, permanent lowercase slug, primary category key, primary module key, Chinese title and English title. Preserve insertion order within each date. Never recycle a slug or rewrite earlier entries when adding a note.
2. Append the English and exact Chinese sentence as a pair to `design/translations.json`. The existing homepage reads the derived `changes` pairs in reverse order and displays five. Do not maintain a second list. Add no speculative releases, personal details, private URLs, credentials or implementation details.
3. Choose keys from `kinds` and `modules` in `design/v3/changelog.js`. A mixed note has one primary category and module so totals count each note once. New modules need bilingual labels and optionally an approved public path. Check the destination locally. Omit links for site-wide changes. Counts represent notes, independent of releases or commits. Both rolling windows include today in New York.
4. Run `npm run doctor` and `npm run verify:all`. Inspect the home list, both languages, the unfiltered archive, the new `/changelog/#update-<slug>` link and shared filters. Keep the original history checksum intact. Screenshots are under `qa-preview/screenshots/` and stay out of Git. Submit a draft PR per CONTRIBUTING.md.

Search and filtering run locally. The URL includes active search terms and filters for history and sharing. Single-entry links omit filters. Use public terms only.
