# CarSenToGram

Geovisual text analytics for exploring spatiotemporal variation in public discourse on Twitter.

**Live app:** https://caglarkoylu.github.io/carsentogram/

The app shows tweets about immigration from before and after the 2017 U.S. travel ban as a
tile-grid cartogram of U.S. states, with topic, sentiment and weekly-distribution views.

> Koylu, C., Larson, R., Dietrich, B. J., & Lee, K.-P. (2019). CarSenToGram: geovisual text
> analytics for exploring spatiotemporal variation in public discourse on Twitter.
> *Cartography and Geographic Information Science*, 46(1), 57–71.
> https://doi.org/10.1080/15230406.2018.1510343

## Versions

| Version | Folder | Address |
|---|---|---|
| 2.0, new source code, matches the paper's figures | repository root | https://caglarkoylu.github.io/carsentogram/ |
| 1.0, the original 2018 app, unchanged | [`archive/`](archive/) | https://caglarkoylu.github.io/carsentogram/archive/ |

`v2/` only redirects to the main page, where version 2.0 now lives. Planned work is in [TODO.md](TODO.md).

## Editing the app

There is no build step: edit a file, push, and GitHub Pages serves it. It uses React and D3,
loaded from cdn.jsdelivr.net at the versions pinned in `index.html`. The interface style follows
FlowMapper; the figure itself keeps the paper's design.

- `src/constants.js`: colors, topic names, titles, week labels, figure dimensions
- `src/figure.js`: keyword clouds and the tile cartogram (Figures 3, 4 and 6)
- `src/tweetview.js`: Tweet View (Figure 5)
- `src/charts.js`: bar charts; `model.js`: data totals and tile sizes; `clouds.js`: word layout
- `src/dialogs.js`: Help and About, including the version number and history
- `src/app.js`: top bar, controls, captions, tooltip and shareable page address
- `data/states.json`, `data/keywords.json`: extracted from the original app
- `data/tweets.json`: built by `tools/build_tweets.py`

### Tweets by state

The original app showed the same tweets for every state. Its data file had been cut to 500
tweets, all from Washington, D.C. An earlier commit of the original repository
(`a772fbd` in https://github.com/rl-grimey/paper) still holds 104,989 tweets by state, and
version 2.0 shows a random sample of up to 100 of them per state. They cover only the first week
after the ban and only positive or negative tweets. Alaska and South Dakota have none in that
week. Account names and links are removed. Montana is not in the data at all.

### Differences from the original app

In Sentiment View, tiles are sized by extreme tweets, as the paper describes; relative scaling
uses one 0-100% scale for all tiles; and relative Distribution View shows each week's share of
the state's own tweets (in the original, that switch had no visible effect).

## About the archived version

The original React app was hosted at `ryan-p-larson.github.io/paper/`. `archive/` holds the
**compiled production build** captured by the Internet Archive on 2020-09-19:

https://web.archive.org/web/20200919063532/https://ryan-p-larson.github.io/paper/

Its React source is at https://github.com/rl-grimey/paper. All its data is embedded in the
JavaScript bundle, so it is fully static.

### Changes from the archived build

The files in `archive/` are byte-for-byte the archived files, except:

- `index.html`: asset paths changed from `/paper/...` to relative `./...`.
- `static/js/main.243aca32.js`: two minimal patches
  - webpack public path `"/paper/"` → `"./"`
  - service-worker registration disabled (`if("serviceWorker"in navigator)` → `if(!1)`),
    because the original `service-worker.js` wasn't archived.
- `.nojekyll` (repository root) added so GitHub Pages serves the files as is.

External dependencies loaded at runtime: Bootstrap 3.3.7 CSS (maxcdn.bootstrapcdn.com) and
the Roboto font (Google Fonts).

## Hosting

GitHub Pages serves the site from the `main` branch, root folder.

To preview locally:

```bash
python -m http.server 8765
```
