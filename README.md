# Dheer Fertility (concept)
A website and a private question desk for a fictional fertility clinic in Raipur, in Hindi and English. Nothing typed on the site leaves the browser.

- `npm install`, then `npm run dev` to work on it, `npm run check` before publishing, `npm run test:browser` for the browser tests.
- Words: `tools/words.py`, then `python3 tools/words.py`. Every phrase has an English and a Hindi half.
- Prices, ages, days and rules: `src/domain/clinic.js`. Pages: `pages/`.
- Pictures: rendered in Blender from `tools/clinic/blue.py`, turned into web pictures by `tools/art.py`.
- Read `docs/HANDOVER.md` before a real clinic uses any of this. A doctor must approve every medical line.
