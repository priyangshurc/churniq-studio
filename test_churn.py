import unittest
import numpy as np
from model import train, split, score, evaluate, explain, validate


class ChurnTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.model,cls.x,cls.y,cls.scores = train()

    def test_groups(self):
        a,b,_,_ = split()
        self.assertFalse(set(map(tuple,a.values)) & set(map(tuple,b.values)))

    def test_explanation(self):
        for i in range(5):
            terms,base = explain(self.model,self.x.iloc[[i]])
            self.assertAlmostEqual(1/(1+np.exp(-base-terms.sum())), self.scores["XGBoost"][i], places=5)

    def test_threshold(self):
        a,b = [score(self.model,self.x,t) for t in [.2,.8]]
        self.assertTrue((a.Review >= b.Review).all())
        self.assertTrue(a.Risk.equals(b.Risk))

    def test_validation(self):
        for bad in [self.x.assign(Plan=3), self.x.assign(Calls=-1), self.x.assign(Texts=.5),
                    self.x.assign(Complaint=np.nan), self.x.assign(Churn=1), self.x.iloc[:0]]:
            with self.assertRaises(ValueError):
                validate(bad)

    def test_batch(self):
        scored = score(self.model,self.x,.5)
        np.testing.assert_allclose(scored.Risk,self.scores["XGBoost"])
        self.assertEqual(len(scored),635)

    def test_metrics(self):
        results = evaluate(self.y,self.scores,.5)
        self.assertEqual(len(results),3)
        self.assertTrue((results["Avg precision"] > self.y.mean()).all())

    def test_api(self):
        from server import parse, predict
        from model import ROOT
        self.assertEqual(len(parse((ROOT/'sample.csv').read_bytes())['scores']),100)
        self.assertAlmostEqual(predict(self.x.iloc[0].tolist())['risk'],self.scores['XGBoost'][0])
