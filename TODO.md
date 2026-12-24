# To do

## Recover the full tweets from the server

Tweet View now shows real tweets from each state, but only from the first week after the ban
and only positive or negative ones. To show tweets for every week:

- [ ] Export the geolocated tweets from the server for December 30, 2016 to the week of February 24, 2017.
      Needed per tweet: text, date, state FIPS code.
- [ ] Attach the paper's sentiment polarity and topic to each tweet. If the original scores are
      not stored with the tweets, they must be recomputed, and the new totals checked against
      `data/states.json` before use.
- [ ] Check why Montana is missing, and why Alaska and South Dakota have no tweets in the first
      week after the ban.
- [ ] Extend `tools/build_tweets.py` to sample per state and week, so that clicking a bar can show
      that week's tweets. Keep removing account names and links.
- [ ] Decide how much tweet text to publish, given the platform's redistribution terms.

A partial source already exists: `data/datatable.csv` in commit `8b1ccb0` of
https://github.com/rl-grimey/paper has 336,753 tweets with state and a before/after flag, but
no week, and clusters numbered 0-7 that do not match the final topics.

## Ideas

- [ ] Mark states with few tweets (Arkansas has 87 in the first week after the ban), where relative bars are unstable.
- [ ] Compare two states side by side in Tweet View.
- [ ] Keyword clouds for a selected state or week (needs the full tweets).
