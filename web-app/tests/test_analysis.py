import copy
import sys
import unittest
from pathlib import Path

import numpy as np
import spm1d

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'dist'))
from analysis import analyze, analyze_json


class AnalysisTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        rng = np.random.default_rng(42)
        cls.x = np.linspace(20, 70, 81)
        cls.ys = [np.array([
            np.sin(cls.x / 15) * 3
            + np.convolve(rng.normal(size=101), np.ones(21) / 21, mode='valid')
            + rng.normal() * .3 + k * np.exp(-((cls.x - 45) / 10)**2) * 2
            for _ in range(8)]) for k in range(3)]
        cls.cells = [['time'] + ['A']*8 + ['B']*8 + ['C']*8] + np.column_stack([cls.x, *[y.T for y in cls.ys]]).tolist()

    def payload(self, kind='welch'):
        return dict(cells=copy.deepcopy(self.cells), hasTime=True,
                    groups=['A', 'B', 'C'] if kind == 'anova' else ['A', 'B'],
                    test=kind, alpha=.05, pairedConfirmed=True, posthoc=True)

    def test_all_tests_match_direct_spm1d(self):
        for kind in ('paired', 'welch', 'student', 'anova'):
            with self.subTest(kind=kind):
                p = self.payload(kind)
                if kind == 'paired':
                    expected = spm1d.stats.ttest_paired(*self.ys[:2]).inference(.05, two_tailed=True)
                elif kind == 'anova':
                    expected = spm1d.stats.anova1(self.ys, equal_var=True).inference(.05)
                else:
                    expected = spm1d.stats.ttest2(*self.ys[:2], equal_var=kind == 'student').inference(.05, two_tailed=True)
                out = analyze(p)
                np.testing.assert_allclose(out['main']['statistic'], expected.z)
                self.assertAlmostEqual(out['main']['threshold'], expected.zstar)
                self.assertEqual(out['main']['reject'], expected.h0reject)
                for cluster, original in zip(out['main']['clusters'], expected.clusters):
                    self.assertAlmostEqual(cluster['start'], np.interp(original.endpoints[0], np.arange(81), self.x))
                if kind == 'anova':
                    self.assertEqual(len(out['posthoc']), 3)
                    direct = spm1d.stats.ttest2(*self.ys[:2], equal_var=True).inference(.05 / 3, two_tailed=True)
                    self.assertAlmostEqual(out['posthoc'][0]['threshold'], direct.zstar)
                    for cluster in out['posthoc'][0]['clusters']:
                        self.assertAlmostEqual(cluster['pAdjusted'], min(1, cluster['p'] * 3))

    def test_without_time_normalizes_axis(self):
        p = self.payload()
        p['hasTime'] = False
        p['cells'] = [row[1:] for row in p['cells']]
        out = analyze(p)
        self.assertEqual((out['x'][0], out['x'][-1]), (0, 100))

    def test_invalid_data_and_pairing_rejected(self):
        for value in ('', 'oops', 'nan', 'inf'):
            p = self.payload()
            p['cells'][10][1] = value
            with self.subTest(value=value), self.assertRaises(ValueError):
                analyze(p)
        p = self.payload('paired'); p['pairedConfirmed'] = False
        with self.assertRaisesRegex(ValueError, '被験者順'):
            analyze(p)
        p = self.payload(); p['cells'][10][0] += .1
        with self.assertRaisesRegex(ValueError, '等間隔'):
            analyze(p)
        p = self.payload(); p['cells'][0][1] = ''
        with self.assertRaisesRegex(ValueError, 'グループ名'):
            analyze(p)

    def test_no_significant_anova_skips_posthoc(self):
        p = self.payload('anova')
        # All groups contain identical sets of variable observations, producing F=0.
        p['cells'] = [self.cells[0]] + np.column_stack([self.x, self.ys[0].T, self.ys[0].T, self.ys[0].T]).tolist()
        out = analyze(p)
        self.assertFalse(out['main']['reject'])
        self.assertTrue(out['posthocSkipped'])
        self.assertEqual(out['posthoc'], [])

    def test_json_serializable(self):
        import json
        out = json.loads(analyze_json(json.dumps(self.payload())))
        self.assertEqual(out['spm1dVersion'], '0.4.54')


if __name__ == '__main__':
    unittest.main()
