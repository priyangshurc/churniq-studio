# ChurnIQ Studio • v2

## Purpose
Help retention analysts prioritize contact under a limited budget, inspect predictions and explore the assumptions behind a campaign. Keep the experience accessible on a phone and a laptop without paid inference.

## Release criteria
- Landing experience supports pointer movement, pause and reduced motion.
- The dashboard, queue and model comparison share one inclusive review threshold. Display misses and false alarms explicitly.
- Clicking a profile loads nine editable variables. Each change calls the scoring API. Distinguish original score, scenario and signed TreeSHAP log-odds.
- Compare three classifiers on the same holdout and export the current metrics.
- Respect CSV input limits, preserve row order and export predictions. Reject unexpected schemas.
- Calculate break-even and expected net value from explicit assumptions using retrospective labels.
- Treat private accounts, outbound marketing, production decision automation and persistent uploads as out of scope.
