"""Builds data/tweets.json: a random sample of up to 100 tweets per state.

The per-state tweets come from an early commit of the original app's repository
(https://github.com/rl-grimey/paper). A later commit replaced them with 500 tweets
from Washington, D.C., which is why every state showed the same tweets.

    git -C path/to/paper show a772fbd:src/data/tweets.json > tweets_by_state.json
    python tools/build_tweets.py tweets_by_state.json

Output: { "OH": { "n": <tweets available>, "tweets": [[message, week, polarity, topic], ...] }, ... }
"US" is a sample of all states; its rows end with the state's abbreviation.
"""
import html
import json
import random
import re
import sys
from pathlib import Path

SAMPLE = 100
DATA = Path(__file__).resolve().parent.parent / 'data'


def clean(text):
    text = html.unescape(text).replace('\ufffd', '')
    text = re.sub(r'https?://\S*', '', text)
    text = re.sub(r'\S+@\S+\.\w+', '[email]', text)
    text = re.sub(r'@\s?\w+', '@user', text)  # do not publish account names
    return re.sub(r'\s+', ' ', text).strip()


def main(source):
    raw = json.loads(Path(source).read_text(encoding='utf-8'))
    states = json.loads((DATA / 'states.json').read_text(encoding='utf-8'))
    rng = random.Random(2017)
    out, everything = {}, []
    for fips, tweets in sorted(raw.items(), key=lambda kv: kv[0].zfill(2)):
        abbrv = states[fips.zfill(2)]['info']['abbrv']
        rows = {}
        for t in tweets:
            text = clean(t['message'])
            if text:
                rows.setdefault(text, [text, t['week'], round(t['polarity'], 3), t['Topic']])
        rows = list(rows.values())
        out[abbrv] = {'n': len(tweets), 'tweets': rng.sample(rows, min(SAMPLE, len(rows)))}
        everything += [r + [abbrv] for r in rows]
    out['US'] = {'n': sum(s['n'] for s in out.values()), 'tweets': rng.sample(everything, SAMPLE)}
    lines = [f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in out.items()]
    (DATA / 'tweets.json').write_text('{\n' + ',\n'.join(lines) + '\n}\n', encoding='utf-8', newline='\n')
    print(len(out) - 1, 'states,', sum(len(s['tweets']) for s in out.values()), 'tweets')


main(sys.argv[1])
