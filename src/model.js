// Turns data/states.json into one uniform record per tile, plus the U.S. total.
import * as d3 from 'd3';
import { WEEKS } from './constants.js';

const add = (o, k, n) => { o[k] = (o[k] || 0) + n; };
const blank = info => ({ ...info, counts: {}, topics: {}, sents: {} });

export function buildModel(raw) {
  const us = blank({ name: 'United States', abbrv: 'U.S.', global: true, pop: 0, tweets: 0, extreme: 0 });
  const states = Object.values(raw).map(({ info, counts, communities, sentiments }) => {
    const s = blank({ name: info.name, abbrv: info.abbrv, x: info.x, y: info.y, pop: info.pop17, tweets: info.total_tweets, extreme: 0 });
    for (const t of [s, us]) {
      counts.forEach(d => add(t.counts, d.week, d.count));
      for (const w in communities) communities[w].forEach(d => add(t.topics[w] ??= {}, d.community, d.count));
      for (const sign of ['positive', 'negative']) sentiments[sign].forEach(d => {
        add(t.sents[d.week] ??= {}, sign, d.count);
        t.extreme += d.count;
      });
    }
    us.pop += s.pop;
    us.tweets += s.tweets;
    return s;
  });
  return { states, us };
}

// Tile side as a fraction of a full cell (0.5 to 1). As in the original app,
// tweets use a log scale and population uses three size classes.
// Sentiment tiles are sized by extreme (positive + negative) tweets.
export function tileScale(states, sizing, view) {
  const key = sizing === 'population' ? 'pop' : view === 'sents' ? 'extreme' : 'tweets';
  const domain = d3.extent(states, s => s[key]);
  const scale = sizing === 'population'
    ? d3.scaleQuantize(domain, [0.5, 0.675, 0.85, 1])
    : d3.scaleLog(domain, [0.5, 1]);
  return s => scale(s[key]);
}

export const sum = o => d3.sum(Object.values(o || {}));
export const weekMax = tile => d3.max(WEEKS, w => tile.counts[w] || 0);
