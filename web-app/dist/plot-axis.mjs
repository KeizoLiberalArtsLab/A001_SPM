export function niceStep(value) {
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 5, 10].find(n => n * power >= value) * power;
}
export function makeAxis(values, settings = {}) {
  let min = values.reduce((a,b)=>Math.min(a,b),Infinity), max = values.reduce((a,b)=>Math.max(a,b),-Infinity);
  const includesZero = min <= 0 && max >= 0;
  const padding = (max - min || Math.abs(max) || 1) * .08;
  min -= padding;
  max += padding;
  const step = settings.step ?? niceStep((max - min) / 6);
  if (!Number.isFinite(step) || step <= 0) throw new Error('目盛り間隔は0より大きい数にしてください。');
  min = settings.min ?? Math.floor(min / step) * step;
  max = settings.max ?? Math.ceil(max / step) * step;
  if (![min, max].every(Number.isFinite) || min >= max) throw new Error('縦軸は最小値 < 最大値となる有限の数を指定してください。');
  if (includesZero && (min > 0 || max < 0)) throw new Error('データの範囲に0を含むため、縦軸も0を含む範囲にしてください。');
  if ((max - min) / step > 100) throw new Error('目盛りが多すぎます。間隔を大きくしてください（最大100区間）。');
  const ticks = [];
  for (let i = Math.ceil(min / step); i <= Math.floor(max / step); i++) ticks.push(Number((i * step).toPrecision(12)));
  return {min, max, step, ticks};
}
export function tickLabel(value) { return String(Number(value.toPrecision(10))); }
