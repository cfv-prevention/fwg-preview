# Femicide Watch Global: preview

Static site, built from the design canvas "Femicide Watch Global: hele sitet" on 27 December 2026.

Not published. Every page has `noindex, nofollow`, and `robots.txt` asks search engines to stay away. Share the link only with the Advisory Board and partners.

## Pages

| File | Page |
|---|---|
| index.html | The map (front page, with the turning globe) |
| why-it-matters.html | Why it matters, and prevention |
| reports.html | Regional knowledge and reports |
| countries.html | Country pages (map) |
| nigeria.html, south-korea.html, vietnam.html, denmark.html | Country pages |
| who-counts.html | Who counts |
| partners.html | For partners |
| how-we-count.html | How we count |
| data-and-privacy.html | Data and privacy |
| about.html | About us |

## How it works

Each page holds its template in `<script type="text/x-template" id="dc-tpl">` and is drawn by `dc-lite.js`. The globe on the front page is `globe.js` (d3 and topojson from cdnjs, map data in `world.json`). It turns slowly, and its light follows the real position of the sun.

The previous preview is kept in `archive/preview-before-2026-12-27/`.
