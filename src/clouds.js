// Keyword clouds: the top 20 words of each topic, sized in five steps by rank.
import * as d3 from 'd3';
import cloud from 'd3-cloud';
import { FONT } from './constants.js';

const size = d3.scaleQuantize([1, 20], [37, 25, 20, 16, 12.5]);

// d3-cloud silently drops words that do not fit. Retry with other (fixed)
// random seeds, then slightly smaller type, until all 20 are placed.
export function layoutCloud(entries, width, height) {
  const words = entries.slice(0, 20).map(d => ({ text: d.word, base: size(d.rank) }));
  let best = [];
  for (let shrink = 1; shrink > 0.6; shrink -= 0.05) {
    for (let seed = 1; seed <= 25; seed++) {
      let placed;
      cloud().size([width, height]).words(words.map(d => ({ ...d }))).rotate(0).padding(2)
        .font(FONT).fontSize(d => d.base * shrink)
        .random(d3.randomLcg(seed / 26)).on('end', w => { placed = w; }).start();
      if (placed.length > best.length) best = placed;
      if (best.length === words.length) return centered(best);
    }
  }
  return centered(best);
}

function centered(words) {
  const mid = (axis, lo, hi) => (d3.min(words, w => w[axis] + w[lo]) + d3.max(words, w => w[axis] + w[hi])) / 2;
  const dx = mid('x', 'x0', 'x1'), dy = mid('y', 'y0', 'y1');
  return words.map(w => ({ text: w.text, size: w.size, x: w.x - dx, y: w.y - dy }));
}
