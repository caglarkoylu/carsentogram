# CarSenToGram

Geovisual text analytics for exploring spatiotemporal variation in public discourse on Twitter.

**Live app:** https://caglarkoylu.github.io/carsentogram/

The app shows tweets about immigration from before and after the 2017 U.S. travel ban as a
tile-grid cartogram of U.S. states, with topic, sentiment and weekly-distribution views.

> Koylu, C., Larson, R., Dietrich, B. J., & Lee, K.-P. (2019). CarSenToGram: geovisual text
> analytics for exploring spatiotemporal variation in public discourse on Twitter.
> *Cartography and Geographic Information Science*, 46(1), 57–71.
> https://doi.org/10.1080/15230406.2018.1510343

## Two versions

| Version | Folder | Address |
|---|---|---|
| Original app, restored from the Web Archive | repository root | https://caglarkoylu.github.io/carsentogram/ |
| Rebuilt, editable version matching the paper's figures | [`v2/`](v2/) | https://caglarkoylu.github.io/carsentogram/v2/ |

### Editing v2

There is no build step: edit a file, push, and GitHub Pages serves it. It uses React and D3,
loaded from cdn.jsdelivr.net at the versions pinned in `v2/index.html`.

- `v2/src/constants.js`: colors, topic names, titles, week labels, figure dimensions
- `v2/src/figure.js`: keyword clouds and the tile cartogram (Figures 3, 4 and 6)
- `v2/src/tweetview.js`: Tweet View (Figure 5)
- `v2/src/charts.js`: bar charts; `model.js`: data totals and tile sizes; `clouds.js`: word layout
- `v2/src/app.js`: toolbar, captions, tooltip and help text
- `v2/data/*.json`: the data extracted from the original bundle

Data limits: the 500 archived sample tweets are all from the first week after the ban and carry
no state, so Tweet View shows the same sample for every state. Montana is not in the data.

Differences from the original app: in Sentiment View, tiles are sized by extreme tweets, as the
paper describes; relative scaling uses one 0-100% scale for all tiles; and relative Distribution
View shows each week's share of the state's own tweets (in the original, that switch had no
visible effect).

## About this deployment

The original React app was hosted at `ryan-p-larson.github.io/paper/`. Its source repository
was later replaced with a placeholder, so the original source code isn't available. This
deployment restores the **compiled production build** captured by the Internet Archive on
2020-09-19:

https://web.archive.org/web/20200919063532/https://ryan-p-larson.github.io/paper/

All data (state tiles, topics, sentiments, sample tweets) is embedded in the JavaScript
bundle, so the site is fully static.

### Changes from the archived build

The site files in the repository root are byte-for-byte the archived files, except:

- `index.html`: asset paths changed from `/paper/...` to relative `./...`.
- `static/js/main.243aca32.js`: two minimal patches
  - webpack public path `"/paper/"` → `"./"`
  - service-worker registration disabled (`if("serviceWorker"in navigator)` → `if(!1)`),
    because the original `service-worker.js` wasn't archived.
- `.nojekyll` added so GitHub Pages serves the files as is.

External dependencies loaded at runtime: Bootstrap 3.3.7 CSS (maxcdn.bootstrapcdn.com) and
the Roboto font (Google Fonts).

## Hosting

GitHub Pages serves the site from the `main` branch, root folder.

To preview locally:

```bash
python -m http.server 8765
```
