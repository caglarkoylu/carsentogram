// The dialog shell, and the Help and About windows. Version information lives here.
import { useEffect, useRef, useState } from 'react';
import { html } from './constants.js';

const VERSION = '2.0';
const RELEASED = 'December 24, 2026';
const DOI = 'https://doi.org/10.1080/15230406.2018.1510343';

export function Dialog({ className, labelledBy, onClose, children }) {
  const ref = useRef();
  useEffect(() => { ref.current.showModal(); }, []);
  // The dialog's own close event (Esc) arrives late, so the buttons do not wait for it.
  const close = () => { ref.current.close(); onClose(); };
  return html`<dialog ref=${ref} className=${className} aria-labelledby=${labelledBy} onClose=${onClose}
      onClick=${e => { if (e.target === ref.current) close(); }}>
    <div className="dialog-body">
      <button className="close" aria-label="Close" onClick=${close}>✕</button>
      ${children}
    </div>
  </dialog>`;
}

export const Help = ({ onClose }) => html`<${Dialog} className="menu" labelledBy="help-title" onClose=${onClose}>
  <h2 id="help-title">How to read CarSenToGram</h2>
  <p>Each tile is a U.S. state, placed roughly where it sits on the map. Its bars are eight weeks of immigration tweets: four before and four after the first travel ban of January 27, 2017, marked by the dashed line. The framed tile combines all states.</p>
  <h3>Cartograms</h3>
  <p><b>Topic View</b> stacks each week’s tweets by topic. <b>Sentiment View</b> shows positive tweets above and negative tweets below the middle line. <b>Distribution View</b> shows the number of tweets.</p>
  <h3>Data View</h3>
  <p><b>Absolute</b> scales bars to the tile’s busiest week, so compare heights within a tile, not between tiles. <b>Relative</b> shows percentages, which can be compared between states but say nothing about how many tweets there were.</p>
  <h3>Tile Sizing</h3>
  <p>Tiles grow with the number of <b>Tweets</b> (extreme tweets in Sentiment View) or with <b>Population</b>. A minimum size keeps small states readable.</p>
  <h3>Exploring</h3>
  <p>Point at a bar for its numbers. Click a keyword cloud to highlight its topic, and again (or press Esc) to clear it. Click a tile to open the Tweet View with that state’s chart and a sample of its tweets. The page address keeps your settings, so you can copy it to share what you see.</p>
<//>`;

export function About({ onClose }) {
  const cite = useRef();
  const [copied, setCopied] = useState('Copy citation');
  const copy = () => navigator.clipboard.writeText(cite.current.textContent.trim().replace(/\s+/g, ' '))
    .then(() => setCopied('Copied'), () => setCopied('Could not copy'));
  return html`<${Dialog} className="menu" labelledBy="about-title" onClose=${onClose}>
    <div className="hero"><img src="assets/carsentogram-mark.svg" alt="" />
      <div><h2 id="about-title">CarSenToGram</h2>
        <p>Geovisual text analytics for exploring how public discourse on Twitter varies across space and time.</p></div></div>
    <p><span className="pill">Version ${VERSION}</span> <span className="muted">${RELEASED}</span></p>
    <h3>Versions</h3>
    <dl>
      <dt>2.0</dt><dd>Rebuilt with new source code to match the figures in the paper. Each state now opens its own tweets. Adds figure export, exact values, tweet filters and shareable links.</dd>
      <dt>1.0</dt><dd>The original 2018 app, restored from the Internet Archive and kept unchanged. <a href="archive/">Open the archived version</a>. It shows the same tweets, all from Washington, D.C., for every state.</dd>
    </dl>
    <h3>About the data</h3>
    <ul>
      <li>Charts cover tweets from December 30, 2016 to February 2017. Montana is not in the data.</li>
      <li>Tweet View shows up to 100 random tweets per state, drawn from 104,989 recovered tweets with positive or negative sentiment. They are all from the first week after the ban.</li>
      <li>Account names and links have been removed. Tweets are shown as written and may contain offensive language.</li>
    </ul>
    <h3>Team</h3>
    <dl>
      <dt>Caglar Koylu</dt><dd>Lead author</dd>
      <dt>Ryan Larson</dt><dd>Co-author, developer of version 1.0</dd>
      <dt>Bryce J. Dietrich</dt><dd>Co-author</dd>
      <dt>Kang-Pyo Lee</dt><dd>Co-author</dd>
      <dt>Claude</dt><dd>Anthropic’s AI model, developer of version 2.0</dd>
    </dl>
    <h3>How to cite</h3>
    <div className="cite"><p ref=${cite}>Koylu, C., Larson, R., Dietrich, B. J., & Lee, K.-P. (2019). CarSenToGram: geovisual text analytics for exploring spatiotemporal variation in public discourse on Twitter. <i>Cartography and Geographic Information Science, 46</i>(1), 57–71. <a href=${DOI}>${DOI}</a></p>
      <button className="button primary" onClick=${copy}>${copied}</button></div>
    <p className="foot">Developed at the <a href="https://www.geo-social.com/">Geo-Social Lab</a>, University of Iowa · <a href="https://github.com/caglarkoylu/carsentogram">Source code</a></p>
  <//>`;
}
