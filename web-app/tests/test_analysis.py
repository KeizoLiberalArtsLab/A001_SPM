import copy
import sys
import unittest
from pathlib import Path

import numpy as np
import spm1d

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'dist'))
from analysis import analyze, analyze_json
from importlib.metadata import version

IS_V05 = version("spm1d").startswith("0.5.")

def direct_t(field, alpha):
    return field.inference(alpha, **({"dirn": 0} if IS_V05 else {"two_tailed": True}))

def direct_independent(y0, y1, pooled):
    options = {"cov_model": "iid" if pooled else "unstructured"} if IS_V05 else {"equal_var": pooled}
    return spm1d.stats.ttest2(y0, y1, **options)

def threshold(fit):
    return fit.zc if IS_V05 else fit.zstar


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
                    expected = direct_t(spm1d.stats.ttest_paired(*self.ys[:2]), .05)
                elif kind == 'anova':
                    expected = (spm1d.stats.anova1(np.vstack(self.ys), np.repeat([0, 1, 2], 8), cov_model="iid")
                                if IS_V05 else spm1d.stats.anova1(self.ys, equal_var=True)).inference(.05)
                else:
                    expected = direct_t(direct_independent(*self.ys[:2], pooled=kind == 'student'), .05)
                out = analyze(p)
                np.testing.assert_allclose(out['main']['statistic'], expected.z)
                self.assertAlmostEqual(out['main']['threshold'], threshold(expected))
                self.assertEqual(out['main']['reject'], expected.h0reject)
                for cluster, original in zip(out['main']['clusters'], expected.clusters):
                    self.assertAlmostEqual(cluster['start'], np.interp(original.endpoints[0], np.arange(81), self.x))
                if kind == 'anova':
                    self.assertEqual(len(out['posthoc']), 3)
                    direct = direct_t(direct_independent(*self.ys[:2], pooled=True), .05 / 3)
                    self.assertAlmostEqual(out['posthoc'][0]['threshold'], threshold(direct))
                    for cluster in out['posthoc'][0]['clusters']:
                        self.assertAlmostEqual(cluster['pAdjusted'], min(1, cluster['p'] * 3))

    def test_pointwise_effect_sizes(self):
        # Independent check at each node, including unequal group sizes (Welch).
        for kind in ('paired', 'student', 'welch', 'anova'):
            p = self.payload(kind)
            if kind == 'welch':
                for row in p['cells']:
                    del row[8]
            out = analyze(p)
            ys = self.ys if kind == 'anova' else self.ys[:2]
            if kind == 'welch':
                ys = [ys[0][:-1], ys[1]]
            expected = []
            for k in range(len(self.x)):
                a, b = ys[0][:, k], ys[1][:, k]
                if kind == 'paired':
                    value = np.mean(a-b) / np.std(a-b, ddof=1)
                elif kind == 'anova':
                    samples = [y[:, k] for y in ys]
                    grand = np.mean(np.concatenate(samples))
                    ssb = sum(len(v)*(np.mean(v)-grand)**2 for v in samples)
                    sst = sum(np.sum((v-grand)**2) for v in samples)
                    value = ssb/sst
                else:
                    value = (np.mean(a)-np.mean(b))/np.sqrt(((len(a)-1)*np.var(a,ddof=1)+(len(b)-1)*np.var(b,ddof=1))/(len(a)+len(b)-2))
                expected.append(value)
            np.testing.assert_allclose(out['main']['effectSize']['values'], expected)
            if kind == 'anova':
                for pair in out['posthoc']:
                    self.assertEqual(len(pair['effectSize']['values']), len(self.x))
                    self.assertEqual(pair['effectSize']['metric'], 'cohen_d_pooled')
            else:
                reverse = copy.deepcopy(p)
                reverse['groups'] = list(reversed(p['groups']))
                np.testing.assert_allclose(analyze(reverse)['main']['effectSize']['values'], -np.array(expected))

    def test_101_effect_points_without_significant_clusters(self):
        p = self.payload('student')
        x = np.linspace(0, 100, 101)
        y = np.array([np.interp(x, np.linspace(0,100,81), v) for v in self.ys[0]])
        p['cells'] = [['Time'] + ['A']*8 + ['B']*8] + np.column_stack([x,y.T,y.T]).tolist()
        out = analyze(p)
        self.assertFalse(out['main']['reject'])
        self.assertEqual(len(out['main']['effectSize']['values']), 101)
        np.testing.assert_allclose(out['main']['effectSize']['values'], 0)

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
        self.assertEqual(out['spm1dVersion'], version('spm1d'))
        p = self.payload(); p['spm1dVersion'] = '0.0.0'
        with self.assertRaisesRegex(ValueError, '一致しません'):
            analyze(p)


if __name__ == '__main__':
    unittest.main()
