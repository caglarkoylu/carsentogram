import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as d3 from 'd3';
import { html, TOPICS, VIEWS, WEEK_LABELS } from './constants.js';
import { buildModel, sum } from './model.js';
import { Figure } from './figure.js';
import { TweetView } from './tweetview.js';
import { exportFigure } from './export.js';

const Choice = ({ label, value, options, onChange }) => html`
  <div className="choice" role="group" aria-label=${label}><b>${label}</b>
    ${options.map(([v, text]) => html`<button key=${v} aria-pressed=${v === value} onClick=${() => onChange(v)}>${text}</button>`)}
  </div>`;

const CAPTIONS = {
  topics: 'Bar segments show topics, colored as in the keyword clouds. Click a cloud to highlight its topic; click a tile to open the Tweet View.',
  sents: 'Upper blue bars are positive tweets, lower orange bars are negative tweets; neutral tweets are left out. Click a tile for details.',
  counts: 'Orange bars are weeks before the travel ban, blue bars are weeks after it. Click a tile for details.',
};
const SCALING = {
  absolute: 'Bar heights are scaled to each tile’s own maximum.',
  topics: 'Bars show each topic’s share of the week’s tweets.',
  sents: 'Bars show the positive and negative share of the week’s extreme tweets.',
  counts: 'Bars show each week’s share of the state’s own tweets.',
};

function Tooltip({ hover, view }) {
  const { tile, week, x, y } = hover;
  const n = d3.format(',');
  const part = (value, total) => `${n(value)} (${d3.format('.0%')(value / total)})`;
  const total = view === 'sents' ? sum(tile.sents[week]) : tile.counts[week] || 0;
  let rows = [];
  if (total && view === 'topics') {
    const all = sum(tile.topics[week]);
    rows = TOPICS.map(t => [t.name, tile.topics[week]?.[t.id] || 0]).filter(r => r[1]).map(([k, v]) => [k, part(v, all)]);
  } else if (total && view === 'sents') {
    rows = ['positive', 'negative'].map(k => [k, part(tile.sents[week][k] || 0, total)]);
  }
  const style = { left: Math.min(x + 14, innerWidth - 250), top: Math.min(y + 14, innerHeight - 190) };
  return html`<div className="tooltip" style=${style}><b>${tile.name}</b><div>${WEEK_LABELS[week]}</div>
    ${week === 0 ? html`<div>Omitted from the analysis</div>`
      : html`<div>${n(total)} ${view === 'sents' ? 'extreme ' : ''}tweets</div>`}
    ${rows.map(([k, v]) => html`<div key=${k} className="row"><span>${k}</span><span>${v}</span></div>`)}</div>`;
}

const Help = ({ onClose }) => {
  const ref = useRef();
  useEffect(() => { ref.current.showModal(); }, []);
  return html`<dialog ref=${ref} className="help" onClose=${onClose} aria-labelledby="help-title">
    <h2 id="help-title">How to read CarSenToGram</h2>
    <p>Each tile is a U.S. state, placed roughly where it sits on the map. Its bars are eight weeks of immigration tweets: four before and four after the first travel ban of 27 January 2017, marked by the dashed line. The framed tile combines all states.</p>
    <h3>Cartograms</h3>
    <p><b>Topic View</b> stacks each week’s tweets by topic. <b>Sentiment View</b> shows positive tweets above and negative tweets below the middle line. <b>Distribution View</b> shows the number of tweets.</p>
    <h3>Data View</h3>
    <p><b>Absolute</b> scales bars to the tile’s busiest week, so compare heights within a tile, not between tiles. <b>Relative</b> shows percentages, which can be compared between states but say nothing about how many tweets there were.</p>
    <h3>Tile Sizing</h3>
    <p>Tiles grow with the number of <b>Tweets</b> (extreme tweets in Sentiment View) or with <b>Population</b>. A minimum size keeps small states readable.</p>
    <h3>Source</h3>
    <p>Koylu, C., Larson, R., Dietrich, B. J., & Lee, K.-P. (2019). <a href="https://doi.org/10.1080/15230406.2018.1510343">CarSenToGram: geovisual text analytics for exploring spatiotemporal variation in public discourse on Twitter</a>. Cartography and Geographic Information Science, 46(1), 57–71.</p>
    <button onClick=${() => ref.current.close()}>Close</button>
  </dialog>`;
};

function App({ model, keywords, tweets }) {
  const [view, setView] = useState('topics');
  const [scaling, setScaling] = useState('absolute');
  const [sizing, setSizing] = useState('tweets');
  const [topic, setTopic] = useState(null);
  const [open, setOpen] = useState(null);
  const [hover, setHover] = useState(null);
  const [help, setHelp] = useState(false);
  const svg = useRef();
  const relative = scaling === 'relative';

  useEffect(() => {
    // Esc clears the topic highlight, unless it is closing a dialog.
    const esc = e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setTopic(null); };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);

  const save = type => exportFigure(svg.current, `carsentogram-${view}-${scaling}`, type);
  return html`
    <nav>
      <h1 title="Cartographic Topic and Sentiment Visualization of Immigrant-related Tweets before and after the 2017 Travel Ban">CarSenToGram</h1>
      <${Choice} label="Cartograms" value=${view} onChange=${setView} options=${Object.entries(VIEWS).map(([k, v]) => [k, v.button])} />
      <${Choice} label="Data View" value=${scaling} onChange=${setScaling} options=${[['absolute', 'Absolute'], ['relative', 'Relative']]} />
      <${Choice} label="Tile Sizing" value=${sizing} onChange=${setSizing} options=${[['tweets', 'Tweets'], ['population', 'Population']]} />
      <div className="choice" role="group" aria-label="Save figure"><b>Save</b>
        <button onClick=${() => save('svg')}>SVG</button><button onClick=${() => save('png')}>PNG</button></div>
      <button className="help-button" onClick=${() => setHelp(true)}>Help</button>
    </nav>
    <main>
      <div className="figure"><${Figure} ...${{ model, keywords, view, relative, sizing, topic }} svgRef=${svg}
        onTopic=${id => setTopic(t => t === id ? null : id)} onHover=${setHover}
        onOpen=${(tile, week) => { setHover(null); setOpen({ tile, week }); }} /></div>
      <p className="caption">${CAPTIONS[view]} ${SCALING[relative ? view : 'absolute']}</p>
    </main>
    ${hover && html`<${Tooltip} hover=${hover} view=${view} />`}
    ${open && html`<${TweetView} ...${open} ...${{ view, relative, topic, tweets }} onClose=${() => setOpen(null)} />`}
    ${help && html`<${Help} onClose=${() => setHelp(false)} />`}`;
}

const root = createRoot(document.getElementById('root'));
try {
  const [states, keywords, tweets] = await Promise.all(['states', 'keywords', 'tweets'].map(n => d3.json(`data/${n}.json`)));
  // The same 100 sample tweets the original app showed.
  root.render(html`<${App} model=${buildModel(states)} keywords=${keywords} tweets=${tweets.slice(100, 200)} />`);
} catch (e) {
  console.error(e);
  root.render(html`<p className="loading">The data could not be loaded. Please reload the page.</p>`);
}
