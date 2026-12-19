"""Shared SPM engine: called in Pyodide; also executable in native Python tests."""
import json
import warnings
from itertools import combinations

import numpy as np
from scipy.stats import t as student_t
import spm1d
from importlib.metadata import version

SPM_VERSION = version('spm1d')
SPM_V05 = SPM_VERSION.startswith('0.5.')


def independent_ttest(y0, y1, equal_var):
    if SPM_V05:
        return spm1d.stats.ttest2(y0, y1, cov_model='iid' if equal_var else 'unstructured')
    return spm1d.stats.ttest2(y0, y1, equal_var=equal_var)


def infer(field, alpha, two_tailed=False):
    if SPM_V05:
        return field.inference(alpha, dirn=0) if two_tailed else field.inference(alpha)
    return field.inference(alpha, two_tailed=True) if two_tailed else field.inference(alpha)



def effect_size(ys, kind):
    """Pointwise descriptive estimates, independent of cluster selection."""
    if kind == 'anova':
        grand = np.vstack(ys).mean(axis=0)
        between = sum(len(y) * (y.mean(axis=0) - grand)**2 for y in ys)
        within = sum(((y - y.mean(axis=0))**2).sum(axis=0) for y in ys)
        values = between / (between + within)
        metric = 'eta_squared'
    elif kind == 'paired':
        differences = ys[0] - ys[1]
        values = differences.mean(axis=0) / differences.std(axis=0, ddof=1)
        metric = 'cohen_dz'
    else:
        a, b = ys
        pooled = np.sqrt(((len(a)-1)*a.var(axis=0, ddof=1)
                          + (len(b)-1)*b.var(axis=0, ddof=1)) / (len(a)+len(b)-2))
        values = (a.mean(axis=0) - b.mean(axis=0)) / pooled
        metric = 'cohen_d_pooled'
    if not np.isfinite(values).all():
        raise ValueError('効果量を計算できません。データの分散を確認してください。')
    return {'metric': metric, 'values': values.tolist()}


def analyze(payload):
    if payload.get('spm1dVersion', SPM_VERSION) != SPM_VERSION:
        raise ValueError('選択したバージョンと解析エンジンが一致しません。')
    matrix = payload['cells']
    if len(matrix) < 4:
        raise ValueError('グループ名の行と、3時点以上のデータが必要です。')
    has_time = bool(payload.get('hasTime', True))
    offset = int(has_time)
    headers = [str(v).strip() for v in matrix[0][offset:]]
    if not headers or any(not h for h in headers):
        raise ValueError('各データ列の先頭行にグループ名を入力してください。')
    if any(len(row) != len(matrix[0]) for row in matrix):
        raise ValueError('表の列数がそろっていません。空欄を確認してください。')
    try:
        numeric = np.array([[float(v) for v in row] for row in matrix[1:]], dtype=float)
    except (ValueError, TypeError):
        raise ValueError('データに空欄または数値以外の値があります。補間・除外は行っていません。') from None
    if not np.isfinite(numeric).all():
        raise ValueError('NaN・無限大は使用できません。')
    x = numeric[:, 0] if has_time else np.linspace(0, 100, numeric.shape[0])
    if has_time:
        dx = np.diff(x)
        if np.any(dx <= 0) or not np.allclose(dx, dx[0], rtol=1e-4, atol=1e-8):
            raise ValueError('時間列は等間隔かつ昇順にしてください。自動的な時間正規化は行いません。')
    names = list(dict.fromkeys(headers))
    selected = payload.get('groups') or names
    if len(selected) != len(set(selected)) or any(n not in names for n in selected):
        raise ValueError('比較するグループを選び直してください。')
    kind = payload.get('test', 'paired')
    if kind not in ('paired', 'student', 'welch', 'anova'):
        raise ValueError('未対応の検定です。')
    if (kind == 'anova' and len(selected) < 3) or (kind != 'anova' and len(selected) != 2):
        raise ValueError('t検定は2群、ANOVAは3群以上を選択してください。')
    alpha = float(payload.get('alpha', 0.05))
    if not 0 < alpha < 0.5:
        raise ValueError('有意水準は0より大きく0.5より小さい値にしてください。')
    ys = [numeric[:, [i + offset for i, h in enumerate(headers) if h == n]].T for n in selected]
    if any(y.shape[0] < 2 for y in ys):
        raise ValueError('各群に2列以上の独立した観測が必要です。')
    if kind == 'paired':
        if ys[0].shape != ys[1].shape:
            raise ValueError('対応ありt検定では両群の列数を同じにしてください。')
        if not payload.get('pairedConfirmed'):
            raise ValueError('両群の列が同じ被験者順に並んでいることを確認してください。')
        if np.any(np.var(ys[0] - ys[1], axis=0, ddof=1) <= 0):
            raise ValueError('対応差の分散がゼロの時点があります。データを確認してください。')
    elif any(np.any(np.var(y, axis=0, ddof=1) <= 0) for y in ys):
        raise ValueError('群内分散がゼロの時点があります。データを確認してください。')

    def inference_result(inference, label, family_size=1):
        z = np.asarray(inference.z, dtype=float)
        threshold = inference.zc if SPM_V05 else inference.zstar
        if not np.isfinite(z).all() or not np.isfinite(threshold):
            raise ValueError('統計量を計算できません。観測数・分散・波形を確認してください。')
        clusters = []
        for c in inference.clusters:
            start, end = c.endpoints
            p = float(c.p)
            clusters.append({
                'start': float(np.interp(start, np.arange(len(x)), x)),
                'end': float(np.interp(end, np.arange(len(x)), x)),
                'p': p, 'pAdjusted': min(1.0, p * family_size),
                'significant': bool(p <= alpha / family_size),
            })
        return {'label': label, 'statistic': z.tolist(), 'threshold': float(threshold),
                'reject': bool(inference.h0reject), 'clusters': clusters,
                'alpha': alpha / family_size, 'comparisons': family_size,
                'df': [float(v) for v in inference.df]}

    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter('always')
        if kind == 'paired':
            field = spm1d.stats.ttest_paired(*ys)
        elif kind in ('student', 'welch'):
            field = independent_ttest(*ys, equal_var=kind == 'student')
        else:
            field = spm1d.stats.anova1(np.vstack(ys), np.repeat(np.arange(len(ys)), [len(y) for y in ys]), cov_model='iid') if SPM_V05 else spm1d.stats.anova1(ys, equal_var=True)
        inf = infer(field, alpha, two_tailed=kind != 'anova')
        main = inference_result(inf, 'One-way ANOVA' if kind == 'anova' else f'{selected[0]} / {selected[1]}')
        main['effectSize'] = effect_size(ys, kind)
        posthoc = []
        if kind == 'anova' and payload.get('posthoc') and inf.h0reject:
            count = len(ys) * (len(ys) - 1) // 2
            for i, j in combinations(range(len(ys)), 2):
                pair = independent_ttest(ys[i], ys[j], equal_var=True)
                pi = infer(pair, alpha / count, two_tailed=True)
                comparison = inference_result(pi, f'{selected[i]} / {selected[j]}', count)
                comparison['effectSize'] = effect_size([ys[i], ys[j]], 'student')
                posthoc.append(comparison)
    summaries = []
    for name, y in zip(selected, ys):
        mean = y.mean(axis=0)
        ci = student_t.ppf(0.975, y.shape[0] - 1) * y.std(axis=0, ddof=1) / np.sqrt(y.shape[0])
        summaries.append({'name': name, 'n': y.shape[0], 'mean': mean.tolist(),
                          'lower': (mean - ci).tolist(), 'upper': (mean + ci).tolist()})
    return {'x': x.tolist(), 'groups': summaries, 'main': main, 'posthoc': posthoc,
            'test': kind, 'alpha': alpha, 'spm1dVersion': SPM_VERSION,
            'warnings': list(dict.fromkeys(str(w.message) for w in caught)),
            'posthocSkipped': bool(kind == 'anova' and payload.get('posthoc') and not inf.h0reject)}


def analyze_json(payload_json):
    return json.dumps(analyze(json.loads(payload_json)), allow_nan=False)
