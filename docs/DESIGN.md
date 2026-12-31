# Design

**Idea.** Two people, one page. Each picks what worries them, alone. The site joins the two without saying who picked what.

- **Place.** One blue lime-washed wall in morning sun. A swing for two hangs in front of it, with two cushions, two glasses of tea and a shawl. Nobody is in the picture, because the two who matter are reading.
- **Colours.** Wall blue, ink `#0e2438`, marigold `#f7a823` for one person and indigo `#26407a` for the other. Two overlapping dots mean both of you.
- **Letters.** Tiro Devanagari Hindi for headlines, in both scripts. Hind for everything else.
- **A hundred flowers.** Marigold where there was a birth, white jasmine where there was not. Two renders of the same strings, and each flower is cut from one or the other (`src/stage/garland.js`).
- **The lab.** The couple's own label is printed on tubes, dishes and doors by `src/stage/lab.js`.
- **Pictures.** All made in Blender: `tools/clinic/blue.py`. `python3 tools/art.py <renders>` turns them into `public/`.
- **Movement.** Only as an answer to a tap. With reduced motion everything is instant.
