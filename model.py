"""Grouped evaluation and scoring for the UCI Iranian Churn data."""
from pathlib import Path
import numpy as np
import pandas as pd
import xgboost as xgb
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (average_precision_score, roc_auc_score,
                             precision_score, recall_score, f1_score)

ROOT = Path(__file__).parent
FIELDS = ['Failures','Complaint','Months','Charge tier','Seconds','Calls','Texts','Contacts','Plan']
LIMITS = [(0,36),(0,1),(3,47),(0,10),(0,17090),(0,255),(0,522),(0,97),(1,2)]


def data():
    raw = pd.read_csv(ROOT / 'telecom.csv')
    features = raw.iloc[:, [0,1,2,3,4,5,6,7,9]].copy()
    features.columns = FIELDS
    return features, raw.Churn


def split():
    x, y = data()
    groups = pd.util.hash_pandas_object(x, index=False)
    folds = StratifiedGroupKFold(5, shuffle=True, random_state=42)
    train, test = next(folds.split(x, y, groups))
    return x.iloc[train], x.iloc[test], y.iloc[train], y.iloc[test]


def train():
    x, holdout, y, truth = split()
    models = {
        'XGBoost': xgb.XGBClassifier(n_estimators=150, max_depth=4, learning_rate=.08,
                                     random_state=42, n_jobs=2),
        'Random forest': RandomForestClassifier(n_estimators=160, min_samples_leaf=2,
                                                random_state=42, n_jobs=2),
        'Logistic regression': make_pipeline(StandardScaler(), LogisticRegression())
    }
    scores = {name: model.fit(x, y).predict_proba(holdout)[:,1]
              for name, model in models.items()}
    return models['XGBoost'], holdout, truth, scores


def evaluate(truth, scores, cutoff):
    rows = []
    for name, prob in scores.items():
        flag = prob >= cutoff
        rows.append([name, roc_auc_score(truth, prob), average_precision_score(truth, prob),
                     precision_score(truth, flag, zero_division=0), recall_score(truth, flag),
                     f1_score(truth, flag, zero_division=0)])
    return pd.DataFrame(rows, columns=['Model','ROC AUC','Avg precision','Precision','Recall','F1'])


def validate(df):
    if list(df.columns) != FIELDS or not 1 <= len(df) <= 5000:
        raise ValueError('Use the template headers in order and 1–5,000 rows.')
    clean = pd.DataFrame()
    for key, (low, high) in zip(FIELDS, LIMITS):
        col = pd.to_numeric(df[key], errors='coerce')
        if not (col.between(low, high) & col.mod(1).eq(0)).all():
            raise ValueError(f'{key} requires integers from {low} to {high}.')
        clean[key] = col.astype(int)
    return clean


def score(model, df, cutoff):
    out = validate(df)
    prob = model.predict_proba(out)[:,1]
    out.insert(0, 'Row', range(1,len(out)+1))
    out['Risk'] = prob
    out['Review'] = prob >= cutoff
    return out


def explain(model, row):
    # Last column is the expected raw margin. Others are TreeSHAP log-odds.
    terms = model.get_booster().predict(xgb.DMatrix(row), pred_contribs=True)[0]
    return pd.Series(terms[:-1], index=FIELDS), float(terms[-1])


if __name__ == '__main__':
    model, demo, truth, scores = train()
    print(len(demo),truth.sum(),evaluate(truth,scores,.5))
    print(demo.iloc[:3])
    demo.head(100).to_csv(ROOT / 'sample.csv', index=False)
    evaluate(truth,scores,.5).to_csv(ROOT / 'metrics.csv', index=False)
