// Shared settings: change colors, names, labels and figure geometry here.
import React from 'react';
import htm from 'htm';
export const html = htm.bind(React.createElement);

export const FONT = 'Arial, Helvetica, sans-serif';
export const INK = '#222';

// Topic clusters. Ids are the ones used in data/*.json; -1 is "Other".
export const TOPICS = [
  { id: 0, name: 'Muslim Immigrants', color: '#7fc97f' },
  { id: 1, name: 'Islam and Religion', color: '#ffff99' },
  { id: 2, name: "Trump's Order", color: '#fdc086' },
  { id: 3, name: 'Refugee Crises', color: '#beaed4' },
  { id: 4, name: 'Immigration Policy', color: '#fc9272' },
  { id: -1, name: 'Other', color: '#bdbdbd' },
];
export const topicById = new Map(TOPICS.map(t => [t.id, t]));

export const ORANGE = '#ef8a62'; // before the ban / negative
export const BLUE = '#67a9cf';   // after the ban / positive

// Week 0 is the travel ban itself, which the paper omits from the analysis.
export const WEEKS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
export const WEEK_LABELS = {
  '-4': 'Dec 30th, 2016', '-3': 'Jan 6th, 2017', '-2': 'Jan 13th', '-1': 'Jan 20th',
  0: 'Jan 27th Travel Ban', 1: 'Feb 3rd', 2: 'Feb 10th', 3: 'Feb 17th', 4: 'Feb 24th',
};

export const VIEWS = {
  topics: {
    button: 'Topic View', title: 'Tweet Topics of Public Immigration Discourse before and after the Travel Ban',
    global: 'Global Topic-Series', detail: 'Weekly Tweet Topics', axis: ['Topic Tweet Counts', 'Topic % Contribution'],
  },
  sents: {
    button: 'Sentiment View', title: 'Extreme Tweet Sentiments of Public Immigration Discourse before and after the Travel Ban',
    global: 'Global Sentiment-Series', detail: 'Weekly Extreme Sentiments', axis: ['Extreme Tweet Counts', '% of Extreme Tweets'],
  },
  counts: {
    button: 'Distribution View', title: 'Weekly Tweet Counts of Public Immigration Discourse before and after the Travel Ban',
    global: 'Global Time-Series', detail: 'Weekly Tweets', axis: ['Tweet Counts', "% of State's Tweets"],
  },
};

// Figure geometry, in SVG units measured from Figures 3, 4 and 6 of the paper.
export const CELL_W = 168;
export const CELL_H = 174.5;
export const COLS = 11;
export const ROWS = 8;
export const MARGIN = 8;
export const CLOUD_H = 278;
export const CLOUD_GAP = 8;
