// The main figure: keyword clouds plus the tile cartogram, as one SVG so that
// it can be exported exactly as shown. All styling is inline for that reason.
import { useMemo } from 'react';
import { html, FONT, INK, TOPICS, VIEWS, WEEKS, CELL_W, CELL_H, COLS, ROWS, MARGIN, CLOUD_H, CLOUD_GAP } from './constants.js';
import { chartLayout, Bars } from './charts.js';
import { tileScale } from './model.js';
import { layoutCloud } from './clouds.js';

const GRID_W = COLS * CELL_W;
const GRID_H = ROWS * CELL_H;
const CLOUD_W = (GRID_W - CLOUD_GAP * (TOPICS.length - 1)) / TOPICS.length;
const CLOUD_HEAD = 32;

const pressable = (label, action) => ({
  role: 'button', tabIndex: 0, 'aria-label': label, style: { cursor: 'pointer' }, onClick: action,
  onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); action(e); } },
});

function Clouds({ keywords, topic, onTopic }) {
  const layouts = useMemo(() => TOPICS.map(t => layoutCloud(keywords[t.id], CLOUD_W - 8, CLOUD_H - CLOUD_HEAD - 4)), [keywords]);
  return TOPICS.map((t, i) => html`
    <g key=${t.id} transform=${`translate(${i * (CLOUD_W + CLOUD_GAP)},0)`} opacity=${topic === null || topic === t.id ? 1 : 0.5}
       aria-pressed=${topic === t.id} ...${pressable(`Highlight topic ${t.name}`, () => onTopic(t.id))}>
      <rect width=${CLOUD_W} height=${CLOUD_H} fill=${t.color} stroke=${topic === t.id ? '#000' : 'none'} strokeWidth="4" />
      <text x=${CLOUD_W / 2} y="25" textAnchor="middle" fontSize="23" fontWeight="700">${t.name}</text>
      <g transform=${`translate(${CLOUD_W / 2},${(CLOUD_H + CLOUD_HEAD) / 2})`}>
        ${layouts[i].map(w => html`<text key=${w.text} x=${w.x} y=${w.y} textAnchor="middle" fontSize=${w.size}>${w.text}</text>`)}
      </g>
    </g>`);
}

function Tile({ tile, view, relative, topic, cx, cy, scale, onOpen, onHover }) {
  const w = CELL_W * scale, h = CELL_H * scale;
  const { bars, x } = useMemo(() => chartLayout(view, tile, w, h, relative), [view, tile, w, h, relative]);
  const step = x.step();
  return html`
    <g className="tile" transform=${`translate(${cx - w / 2},${cy - h / 2})`}
       ...${pressable(`${tile.name}: open Tweet View`, e => onOpen(tile, +e.target.dataset?.week || null))}
       onMouseLeave=${() => onHover(null)}>
      <rect className="frame" x=${tile.global ? -4 : 0} y=${tile.global ? -4 : 0} width=${w + (tile.global ? 8 : 0)} height=${h + (tile.global ? 8 : 0)}
        fill="#fff" stroke=${tile.global ? '#1d1d1b' : '#dcdcdc'} strokeWidth=${tile.global ? 8 : 2.5} />
      <${Bars} bars=${bars} highlight=${view === 'topics' ? topic : null} />
      <line x1=${w / 2} x2=${w / 2} y1="2" y2=${h - 1} stroke="#4d4d4d" strokeWidth="3" strokeDasharray="8 5" />
      <text x=${w * 0.925} y=${h * 0.175} textAnchor="end" fontSize="17.5">${tile.abbrv}</text>
      ${WEEKS.map(k => html`<rect key=${k} data-week=${k} x=${x(k) - (step - x.bandwidth()) / 2} width=${step} height=${h}
        fill="#fff" fillOpacity="0" onMouseMove=${e => onHover({ tile, week: k, x: e.clientX, y: e.clientY })} />`)}
    </g>`;
}

export function Figure({ model, keywords, view, relative, sizing, topic, onTopic, onOpen, onHover, svgRef }) {
  const top = view === 'topics' ? CLOUD_H + 8 : 0;
  const width = GRID_W + 2 * MARGIN, height = top + GRID_H + 2 * MARGIN;
  const scale = useMemo(() => tileScale(model.states, sizing, view), [model, sizing, view]);
  const common = { view, relative, topic, onOpen, onHover };
  const usX = 2.5 * CELL_W, usY = CELL_H / 2 + 125;
  return html`
    <svg ref=${svgRef} xmlns="http://www.w3.org/2000/svg" viewBox=${`0 0 ${width} ${height}`} fontFamily=${FONT} fill=${INK}
         role="group" aria-label=${VIEWS[view].title}>
      <rect width=${width} height=${height} fill="#fff" />
      <g transform=${`translate(${MARGIN},${MARGIN})`}>
        ${view === 'topics' && html`<${Clouds} keywords=${keywords} topic=${topic} onTopic=${onTopic} />`}
        <g transform=${`translate(0,${top})`}>
          <text x=${CELL_W + 1} y="55" fontSize="25.5" fontWeight="700">${VIEWS[view].title}</text>
          <text x=${usX + CELL_W / 2} y=${usY - CELL_H / 2 - 14} textAnchor="end" fontSize="18">${VIEWS[view].global}</text>
          <${Tile} tile=${model.us} cx=${usX} cy=${usY} scale=${1} ...${common} />
          ${model.states.map(s => html`<${Tile} key=${s.abbrv} tile=${s} scale=${scale(s)}
            cx=${(s.x + 0.5) * CELL_W} cy=${(s.y + 0.5) * CELL_H} ...${common} />`)}
        </g>
      </g>
    </svg>`;
}
