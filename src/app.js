import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as d3 from 'd3';
import { html, TOPICS, topicById, VIEWS, WEEK_LABELS, ORANGE, BLUE } from './constants.js';
import { buildModel, sum } from './model.js';
import { Figure } from './figure.js';
import { TweetView } from './tweetview.js';
import { About, Help } from './dialogs.js';
import { exportFigure } from './export.js';

const Choice = ({ label, value, options, onChange }) => html`
  <div className="choice" role="group" aria-label=${label}><b>${label}</b><div className="segments">
    ${options.map(([v, text]) => html`<button key=${v} aria-pressed=${v === value} onClick=${() => onChange(v)}>${text}</button>`)}
  </div></div>`;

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

// The settings live in the page address, so that a view can be shared:
// #view=sents&scaling=relative&sizing=population&topic=2&state=WI
const ALLOWED = { view: Object.keys(VIEWS), scaling: ['absolute', 'relative'], sizing: ['tweets', 'population'], topic: TOPICS.map(t => `${t.id}`) };
function readAddress(model) {
  const params = new URLSearchParams(location.hash.slice(1));
  const get = key => ALLOWED[key].find(v => v === params.get(key));
  const topic = get('topic');
  return {
    view: get('view') || 'topics', scaling: get('scaling') || 'absolute', sizing: get('sizing') || 'tweets',
    topic: topic === undefined ? null : +topic,
    tile: [model.us, ...model.states].find(t => t.abbrv === params.get('state')),
  };
}

const swatch = (name, color) => html`<span key=${name}><i style=${{ background: color }} />${name}</span>`;
function Key({ view, topic, onClear }) {
  const highlighted = topicById.get(topic);
  return html`<div className="key">
    ${view === 'topics' && highlighted && html`${swatch(`Highlighting ${highlighted.name}`, highlighted.color)}
      <button className="button" onClick=${onClear}>Show all topics</button>`}
    ${view === 'sents' && [swatch('Positive', BLUE), swatch('Negative', ORANGE)]}
    ${view === 'counts' && [swatch('Before the ban', ORANGE), swatch('After the ban', BLUE)]}
    <span><i className="dash" />Travel ban, January 27, 2017</span></div>`;
}

function App({ model, keywords }) {
  const [start] = useState(() => readAddress(model));
  const [view, setView] = useState(start.view);
  const [scaling, setScaling] = useState(start.scaling);
  const [sizing, setSizing] = useState(start.sizing);
  const [topic, setTopic] = useState(start.topic);
  const [open, setOpen] = useState(start.tile ? { tile: start.tile, week: null } : null);
  const [hover, setHover] = useState(null);
  const [menu, setMenu] = useState(null);
  const svg = useRef();
  const relative = scaling === 'relative';

  useEffect(() => {
    // Esc clears the topic highlight, unless it is closing a dialog.
    const esc = e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setTopic(null); };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);
  useEffect(() => {
    const params = new URLSearchParams({ view, scaling, sizing });
    if (topic !== null) params.set('topic', topic);
    if (open) params.set('state', open.tile.abbrv);
    history.replaceState(null, '', `#${params}`);
  }, [view, scaling, sizing, topic, open]);

  const save = type => exportFigure(svg.current, `carsentogram-${view}-${scaling}`, type);
  return html`
    <header className="top">
      <h1 className="brand" title="Cartographic Topic and Sentiment Visualization of Immigrant-related Tweets before and after the 2017 Travel Ban"><img src="assets/carsentogram-mark.svg" alt="" />CarSenToGram</h1>
      <button className="link" onClick=${() => setMenu('help')}>Help</button>
      <button className="link" onClick=${() => setMenu('about')}>About</button>
      <a className="lab" href="https://www.geo-social.com/" target="_blank" rel="noopener noreferrer"><img src="assets/geo-social-logo.png" width="1296" height="362" alt="Geo-Social Lab" /></a>
    </header>
    <div className="controls">
      <${Choice} label="Cartograms" value=${view} onChange=${setView} options=${Object.entries(VIEWS).map(([k, v]) => [k, v.button])} />
      <${Choice} label="Data View" value=${scaling} onChange=${setScaling} options=${[['absolute', 'Absolute'], ['relative', 'Relative']]} />
      <${Choice} label="Tile Sizing" value=${sizing} onChange=${setSizing} options=${[['tweets', 'Tweets'], ['population', 'Population']]} />
      <div className="choice save" role="group" aria-label="Save figure"><b>Save figure</b>
        <button className="button" onClick=${() => save('svg')}>SVG</button><button className="button" onClick=${() => save('png')}>PNG</button></div>
    </div>
    <main>
      <${Key} view=${view} topic=${topic} onClear=${() => setTopic(null)} />
      <div className="figure"><${Figure} ...${{ model, keywords, view, relative, sizing, topic }} svgRef=${svg}
        onTopic=${id => setTopic(t => t === id ? null : id)} onHover=${setHover}
        onOpen=${(tile, week) => { setHover(null); setOpen({ tile, week }); }} /></div>
      <p className="caption">${CAPTIONS[view]} ${SCALING[relative ? view : 'absolute']}</p>
    </main>
    ${hover && html`<${Tooltip} hover=${hover} view=${view} />`}
    ${open && html`<${TweetView} ...${open} ...${{ view, relative, topic }} onClose=${() => setOpen(null)} />`}
    ${menu === 'help' && html`<${Help} onClose=${() => setMenu(null)} />`}
    ${menu === 'about' && html`<${About} onClose=${() => setMenu(null)} />`}`;
}

const root = createRoot(document.getElementById('root'));
try {
  const [states, keywords] = await Promise.all(['states', 'keywords'].map(n => d3.json(`data/${n}.json`)));
  root.render(html`<${App} model=${buildModel(states)} keywords=${keywords} />`);
} catch (e) {
  console.error(e);
  root.render(html`<p className="loading">The data could not be loaded. Please reload the page.</p>`);
}
