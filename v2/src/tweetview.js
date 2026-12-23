// Tweet View (Figure 5): one state's chart with axes, and the sample tweets.
import { useEffect, useMemo, useRef } from 'react';
import * as d3 from 'd3';
import { html, FONT, INK, TOPICS, topicById, VIEWS, WEEKS, WEEK_LABELS, ORANGE, BLUE } from './constants.js';
import { chartLayout, Bars } from './charts.js';

const W = 1100, H = 660;
const M = { top: 12, right: 20, bottom: 28, left: 100 };
const LEGENDS = {
  topics: [4, 3, 2, 1, 0, -1].map(id => topicById.get(id)),
  sents: [{ name: 'Positive', color: BLUE }, { name: 'Negative', color: ORANGE }],
  counts: [{ name: 'Before the travel ban', color: ORANGE }, { name: 'After the travel ban', color: BLUE }],
};

function DetailChart({ tile, view, relative, topic, week }) {
  const items = LEGENDS[view];
  const w = W - M.left - M.right;
  const plot = headroom => chartLayout(view, tile, w, H - M.top - M.bottom - headroom, relative, 0.4);
  // The legend sits over the first two weeks, as in the paper. When bars reach
  // that corner, it moves to a row above the plot instead.
  const collides = plot(0).bars.some(b => b.week <= -3 && b.h > 0 && b.y < items.length * 24 + 8);
  const headroom = collides ? 36 : 0;
  const { bars, x, y } = plot(headroom);
  const h = H - M.top - M.bottom - headroom;
  const format = v => relative ? d3.format('.0%')(Math.abs(v)) : d3.format('~s')(Math.abs(v));
  const ticks = y.ticks(10).filter(t => relative || Number.isInteger(t));
  return html`
    <svg viewBox=${`0 0 ${W} ${H}`} fontFamily=${FONT} fill=${INK} role="img"
         aria-label=${`${tile.name}: ${VIEWS[view].detail}`}>
      <g transform=${`translate(${M.left},${M.top + headroom})`}>
        <${Bars} bars=${bars} highlight=${view === 'topics' ? topic : null} />
        <path d=${`M0,0V${h}`} stroke="#666" />
        ${view === 'sents' && html`<path d=${`M0,${h / 2}H${w}`} stroke="#666" />`}
        ${ticks.map(t => html`<g key=${t} transform=${`translate(0,${y(t)})`}>
          <path d="M-6,0H0" stroke="#666" /><text x="-8" dy="0.35em" textAnchor="end" fontSize="14">${format(t)}</text></g>`)}
        ${WEEKS.map(k => html`<g key=${k} transform=${`translate(${x(k) + x.bandwidth() / 2},${h})`}>
          <path d="M0,0V6" stroke="#666" />
          <text y="21" textAnchor="middle" fontSize="12.5" fontWeight=${k === week ? 700 : 400}>${WEEK_LABELS[k]}</text></g>`)}
        <text transform=${`translate(-58,${h / 2}) rotate(-90)`} textAnchor="middle" fontSize="19">${VIEWS[view].axis[+relative]}</text>
        ${items.map((t, i) => html`<g key=${t.name} transform=${collides ? `translate(${i * 162},-36)` : `translate(10,${i * 24})`}>
          <rect width=${collides ? 20 : 43} height="19" fill=${t.color} />
          <text x=${collides ? 26 : 49} y="14" fontSize="13">${t.name}</text></g>`)}
      </g>
    </svg>`;
}

const sentimentColor = d3.scaleQuantize([-1, 1], ['#b2182b', '#ef8a62', '#fddbc7', '#d1e5f0', '#67a9cf', '#2166ac']);
const isDark = c => d3.lab(c).l < 60;
const hideHandles = s => s.replace(/@\w+/g, '@user');

const TweetTable = ({ tweets }) => html`
  <table>
    <thead><tr><th>Week</th><th>Message</th><th>Sentiment</th><th>Topic</th></tr></thead>
    <tbody>${tweets.map((t, i) => {
      const fill = sentimentColor(t.polarity), topic = topicById.get(t.Topic);
      return html`<tr key=${i}><td>${t.week}</td><td>${hideHandles(t.message)}</td>
        <td style=${{ background: fill, color: isDark(fill) ? '#fff' : INK }}>${t.polarity.toFixed(2)}</td>
        <td style=${{ background: topic.color }} title=${topic.name}>${t.Topic}</td></tr>`;
    })}</tbody>
  </table>`;

export function TweetView({ tile, week, view, relative, topic, tweets, onClose }) {
  const ref = useRef();
  useEffect(() => { ref.current.showModal(); }, []);
  const rows = useMemo(() => tweets.filter(t => view !== 'topics' || topic === null || t.Topic === topic)
    .sort((a, b) => a.polarity - b.polarity), [tweets, view, topic]);
  return html`
    <dialog ref=${ref} className="tweet-view" aria-labelledby="tv-title" onClose=${onClose}
      onClick=${e => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="tv-body">
        <header><h2 id="tv-title">${tile.name}'s ${VIEWS[view].detail} (${relative ? '%' : 'Count'})</h2>
          <button onClick=${() => ref.current.close()} aria-label="Close Tweet View">✕</button></header>
        <${DetailChart} ...${{ tile, view, relative, topic, week }} />
        <p className="note">Sample tweets from the first week after the ban, for all states together: the archived data does not record each tweet's state.
          ${view === 'topics' && topic !== null ? ` Showing topic “${topicById.get(topic).name}” only.` : ''}</p>
        ${rows.length ? html`<${TweetTable} tweets=${rows} />` : html`<p className="note">No sample tweets for this topic.</p>`}
      </div>
    </dialog>`;
}
