# ChurnIQ Studio

An interactive telecom retention workbench. Review customers, change their usage profiles and compare the cost of false alarms with the cost of missing churners.

![Landing screen](home1440.png)

## Run locally

Extract the complete folder first. On Windows, use Python 3.12 with the Python launcher. Double-click Start-Windows.bat and keep the console open. Allow time for package installation and model fitting. The app opens at http://127.0.0.1:8502. Stop any older process using that port first.

For manual setup, run the following in a Python 3.12 virtual environment in the project folder.

```sh
python -m pip install -r requirements.txt
python server.py
```

The compiled React app is in public. No Node.js or API key is required to use it. Internet access is needed for first-time package installation.

## Two-minute walkthrough

1. Explore dashboard. At the 50% cutoff XGBoost flags 103 profiles, finds 85 of 101 churners and misses 16. Lower the cutoff to expand the queue.
2. Select C-555. Change Complaint from Yes to No. Inspect the change in score and the signed TreeSHAP contributions. These describe the model, not the effects of resolving a complaint.
3. Open Model arena to compare precision and recall. Export a snapshot at your cutoff. Print / PDF uses your browser print dialog for the visible section.
4. In Batch scoring download the 100-row example, upload it and download predictions. Use the same nine integer columns in order. The app lists their ranges. Use anonymized demo rows only. Results retain row numbers. Clearing or refreshing removes the in-page results.
5. In Retention ROI, explore how many true churners a campaign would need to save. These rupee amounts and treatment effects are hypothetical.

![Scenario lab](lab1440.png)

## Architecture

React and TypeScript render the app. A custom Canvas projection animates an original 3D surface. Motion handles transitions and Recharts renders risk bins. FastAPI serves static assets and three endpoints. GET /api/study returns the public holdout. POST /api/profile accepts a JSON array. POST /api/batch accepts raw CSV bytes, capped at 2 MB and 5,000 rows. Uploaded rows are processed in memory. Use this unauthenticated demo with non-sensitive data only.

## Reproduce the analysis

Run `python -m unittest -v` to check data separation, validation, scoring and explanations. Run `python model.py` to regenerate metrics.csv and sample.csv. Copy sample.csv into public after changing the model. The app fits all three models once per server start. To change the frontend use Node 24, `npm ci`, `npm test` for type checks and `npm run build` to refresh the bundled assets.

The first fold of five shuffled stratified group folds (seed 42) holds out 635 of 3,150 rows. Identical input profiles stay together. No stable user ID is available. Inputs cover the first nine months. Churn is measured at month 12. Age, age group, status and derived customer value are excluded. Charge tier includes the observed value 10. The classifier is uncalibrated. This is one split from one provider. Exploring cutoffs on the holdout is not independent validation.

| Classifier | ROC AUC | Average precision | F1 at 50% |
|---|---:|---:|---:|
| XGBoost | .9825 | .9244 | .8333 |
| Random forest | .9830 | .9265 | .8168 |
| Logistic regression | .9532 | .8169 | .6667 |

## Hosting

Use a Python web service with Python 3.12, build command `pip install -r requirements.txt`, start command `python server.py` and a PORT environment variable. The bundled frontend and API run together. A static host alone cannot score profiles. Installation and public hosting are separate steps. Check provider quotas before deployment.

## Attribution

[UCI Machine Learning Repository, Iranian Churn (2020)](https://archive.ics.uci.edu/dataset/563/iranian+churn+dataset), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). telecom.csv is the renamed original. sample.csv contains 100 held-out rows and nine renamed inputs under the same license. UI profile numbers identify holdout rows only. AI-assisted portfolio project. See notices for third-party credits.
