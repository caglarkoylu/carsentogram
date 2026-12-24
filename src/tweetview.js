// Tweet View (Figure 5): one state's chart with axes, and a sample of its tweets.
import { useEffect, useState } from 'react';
import * as d3 from 'd3';
import { html, FONT, INK, TOPICS, topicById, VIEWS, WEEKS, WEEK_LABELS, ORANGE, BLUE } from './constants.js';
import { chartLayout, Bars } from './charts.js';
import { Dialog } from './dialogs.js';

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
const TweetTable = ({ rows, national }) => html`
  <table>
    <thead><tr>${national && html`<th>State</th>`}<th className="week">Week</th><th>Message</th><th>Sentiment</th><th>Topic</th></tr></thead>
    <tbody>${rows.map(([message, week, polarity, id, state]) => {
      const fill = sentimentColor(polarity), topic = topicById.get(id);
      return html`<tr key=${message}>${national && html`<td>${state}</td>`}<td className="week">${WEEK_LABELS[week]}</td><td className="message">${message}</td>
        <td style=${{ background: fill, color: isDark(fill) ? '#fff' : INK }}>${polarity.toFixed(2)}</td>
        <td style=${{ background: topic.color }}>${topic.name}</td></tr>`;
    })}</tbody>
  </table>`;

// The tweets are loaded when the first Tweet View opens. See tools/build_tweets.py.
let request;
const loadTweets = () => request ??= d3.json('data/tweets.json').catch(e => { request = null; throw e; });

function Sample({ tile, startTopic }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [topic, setTopic] = useState(startTopic ?? 'all');
  const [sign, setSign] = useState('all');
  const [query, setQuery] = useState('');
  useEffect(() => {
    let live = true;
    loadTweets().then(d => live && setData(d), e => { console.error(e); if (live) setError(true); });
    return () => { live = false; };
  }, []);
  if (error) return html`<p className="note" role="alert">The tweets could not be loaded. Close this window and open it again to retry.</p>`;
  if (!data) return html`<p className="note">Loading tweets…</p>`;
  const sample = data[tile.global ? 'US' : tile.abbrv];
  if (!sample) return html`<p className="note">There are no tweets from ${tile.name} to show: the recovered tweets cover only the first week after the ban, when this state has none.</p>`;
  const words = query.trim().toLowerCase();
  const rows = sample.tweets.filter(([message, , polarity, id]) => (topic === 'all' || id === +topic)
    && (sign === 'all' || Math.sign(polarity) === +sign) && message.toLowerCase().includes(words))
    .sort((a, b) => a[2] - b[2]);
  const size = sample.tweets.length, n = d3.format(',');
  return html`
    <div className="filters">
      <h3>Tweets from ${tile.global ? 'all states' : tile.name}</h3>
      <input type="search" aria-label="Search tweets" placeholder="Search tweets" value=${query} onChange=${e => setQuery(e.target.value)} />
      <select aria-label="Sentiment" value=${sign} onChange=${e => setSign(e.target.value)}>
        <option value="all">All sentiments</option><option value="1">Positive</option><option value="-1">Negative</option></select>
      <select aria-label="Topic" value=${topic} onChange=${e => setTopic(e.target.value)}>
        <option value="all">All topics</option>${TOPICS.map(t => html`<option key=${t.id} value=${t.id}>${t.name}</option>`)}</select>
    </div>
    <p className="note" role="status">Showing ${rows.length} of ${size} tweets${size < sample.n ? `, sampled from ${n(sample.n)} recovered` : ''}. All are positive or negative tweets from the first week after the ban.</p>
    ${rows.length > 0 && html`<${TweetTable} rows=${rows} national=${tile.global} />`}`;
}

export function TweetView({ tile, week, view, relative, topic, onClose }) {
  const owner = tile.name + (tile.name.endsWith('s') ? '’' : '’s');
  return html`
    <${Dialog} className="tweet-view" labelledBy="tv-title" onClose=${onClose}>
      <h2 id="tv-title">${owner} ${VIEWS[view].detail} (${relative ? '%' : 'Count'})</h2>
      <${DetailChart} ...${{ tile, view, relative, topic, week }} />
      <${Sample} tile=${tile} startTopic=${view === 'topics' ? topic : null} />
    <//>`;
}
