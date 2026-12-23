// The bar charts drawn inside the tiles and, larger, in the Tweet View.
// Each layout returns { bars: [{week, key, x, y, w, h, fill}], x, y }.
import * as d3 from 'd3';
import { html, WEEKS, TOPICS, topicById, ORANGE, BLUE } from './constants.js';
import { sum, weekMax } from './model.js';

const band = (w, padding) => d3.scaleBand(WEEKS, [1, w - 1]).padding(padding);

function topics(tile, w, h, relative, padding) {
  const x = band(w, padding);
  const y = d3.scaleLinear([0, relative ? 1 : weekMax(tile)], [h, 0]);
  const rows = WEEKS.filter(k => tile.topics[k]).map(week => {
    const total = relative ? sum(tile.topics[week]) || 1 : 1;
    return { week, ...Object.fromEntries(TOPICS.map(t => [t.id, (tile.topics[week][t.id] || 0) / total])) };
  });
  // Largest topic at the bottom, decided per state as in the paper.
  const stack = d3.stack().keys([-1, 0, 1, 2, 3, 4]).order(d3.stackOrderDescending)(rows);
  const bars = stack.flatMap(series => series.map(d => ({
    week: d.data.week, key: series.key, x: x(d.data.week), w: x.bandwidth(),
    y: y(d[1]), h: y(d[0]) - y(d[1]), fill: topicById.get(series.key).color,
  })));
  return { bars, x, y };
}

function counts(tile, w, h, relative, padding) {
  const x = band(w, padding);
  const value = k => (tile.counts[k] || 0) / (relative ? tile.tweets : 1);
  // Relative: share of the state's own tweets, on one 0-100% scale for all tiles.
  const y = d3.scaleLinear([0, relative ? 1 : weekMax(tile)], [h, 0]).nice();
  const bars = WEEKS.map(week => ({
    week, key: 'count', x: x(week), w: x.bandwidth(), y: y(value(week)), h: h - y(value(week)),
    fill: week < 0 ? ORANGE : BLUE,
  }));
  return { bars, x, y };
}

function sents(tile, w, h, relative, padding) {
  const x = band(w, padding);
  const value = (k, sign) => (tile.sents[k]?.[sign] || 0) / (relative ? sum(tile.sents[k]) || 1 : 1);
  const max = relative ? 1 : d3.max(WEEKS, k => Math.max(value(k, 'positive'), value(k, 'negative')));
  const top = d3.scaleLinear([0, max], [0, h / 2]).nice();
  const limit = top.domain()[1];
  const y = d3.scaleLinear([-limit, limit], [h, 0]); // positive up, negative down
  const bars = WEEKS.flatMap(week => ['positive', 'negative'].map(sign => {
    const height = top(value(week, sign));
    return { week, key: sign, x: x(week), w: x.bandwidth(), h: height,
      y: sign === 'positive' ? h / 2 - height : h / 2, fill: sign === 'positive' ? BLUE : ORANGE };
  }));
  return { bars, x, y };
}

const LAYOUTS = { topics, counts, sents };
export const chartLayout = (view, tile, w, h, relative, padding = 0.075) =>
  LAYOUTS[view](tile, w, h, relative, padding);

// highlight: a topic id, or null. Other topics fade when one is selected.
export const Bars = ({ bars, highlight = null }) => bars.filter(b => b.h > 0).map(b => {
  const on = highlight === null || b.key === highlight;
  return html`<rect key=${b.week + '/' + b.key} x=${b.x} y=${b.y} width=${b.w} height=${b.h} fill=${b.fill}
    opacity=${on ? 1 : 0.25} stroke=${highlight !== null && on ? '#777' : 'none'} />`;
});
