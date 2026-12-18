# Homicide study · 2021–2025

Original public edition at https://tian-homicide-study.tian-liao-4133.chatgpt.site/ retrieved 2026-12-18. The HTML fragment and bilingual labels live in design/homicide.html. The chart code, styles, aggregate data and reproduction script are in public/research/homicide/. The cover is generated from national counts. No remote chart runtime or individual records are served.

## Reproduce outside the public tree

1. Install pandas, numpy, scipy and openpyxl. In a separate directory, unpack the annual FBI Crime Data Explorer Master Files → SHR for 2021 through 2025 into raw/shr-YYYY.txt. Download the same five NYPD supplementary homicide reports as nYYYY.xlsx. Use the Census Vintage 2025 files named in study.py.
2. Run `python /path/to/study.py recomputed.js`. Compare against data.js with cmp. The December 18 run matched byte for byte (SHA-256 d1746455fa10c0075c8cc99d496133fe3d2885c79f9db5567faf10ff3e62b904). For updated inputs, review coverage, geographic checks, four Fisher tables, fixed interval inputs and narrative together before publishing.
3. The national sample contains 26,152 cases including 3,295 strangers. NYC has 2,008 victims across 1,940 incidents. Known first-suspect group leaves 1,506 victims or 1,446 incidents. The 206 stranger records collapse to 200 incidents by year and ID. This last check needs the original NYPD files because aggregate rows have no IDs. Geography uses strata with at least two cases. No result required a numeric correction.
4. Run npm run verify. With the preview running on port 5173, run node scripts/homicide-qa.mjs and node scripts/browser-qa.mjs.
