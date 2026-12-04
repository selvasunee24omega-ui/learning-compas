import unittest
from preflight import blockers

class PreflightTests(unittest.TestCase):
    def setUp(self):
        self.m = {"models":[{"id":"synthetic","reviewed":True,"license":"MIT","revision":"a"*40}],"dataset":{"independentReview":False,"frozenSha256":None},"runtime":{"dependencyLock":"synthetic.lock"}}
    def test_exploratory(self):
        self.assertEqual(blockers(self.m,"exploratory"),[])
    def test_formal_requires_review(self):
        self.assertTrue(blockers(self.m,"formal"))
        self.m["dataset"]={"independentReview":True,"frozenSha256":"b"*64}
        self.assertEqual(blockers(self.m,"formal"),[])
    def test_unpinned_model_blocks_both(self):
        self.m["models"][0]["revision"]=None
        for mode in ("exploratory","formal"):
            self.assertTrue(any("Unverified model" in x for x in blockers(self.m,mode)))
    def test_missing_lock_blocks_both(self):
        self.m["runtime"]["dependencyLock"]=None
        for mode in ("exploratory","formal"):
            self.assertIn("Dependency lock required",blockers(self.m,mode))
    def test_unknown_mode(self):
        with self.assertRaises(ValueError):
            blockers(self.m,"production")

if __name__ == "__main__":
    unittest.main()
