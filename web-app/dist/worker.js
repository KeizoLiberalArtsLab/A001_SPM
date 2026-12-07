/* All observations remain in this worker; only runtime packages are downloaded. */
const indexURL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let runtime, runtimeVersion, running = false;
async function initialize(requested) {
  const response = await fetch('./spm-versions.json', {cache: 'no-cache'});
  if (!response.ok) throw new Error('解析エンジンの設定を読み込めませんでした。');
  const config = await response.json();
  const version = requested ?? config.default;
  if (!Object.hasOwn(config.versions, version)) throw new Error('未対応のspm1dバージョンです。');
  if (runtime && runtimeVersion !== version) throw new Error('バージョン切替には新しい解析エンジンが必要です。');
  if (runtime) return runtime;
  runtimeVersion = version;
  const definition = config.versions[version];
  postMessage({type: 'status', text: '解析エンジンを準備しています。初回は数分かかる場合があります…'});
  importScripts(indexURL + 'pyodide.js');
  const py = await loadPyodide({indexURL: new URL(indexURL, self.location.href).href});
  await py.loadPackage(['numpy', 'scipy', 'matplotlib', 'micropip', ...definition.pyodidePackages]);
  const wheels = definition.localWheels
    ? definition.localWheels.map(name => new URL('./runtime/' + name, self.location.href).href)
    : Object.entries(definition.wheels).map(([name, release]) => name + '==' + release);
  py.globals.set('spm_wheels_json', JSON.stringify(wheels));
  await py.runPythonAsync('import json, micropip\nawait micropip.install(json.loads(spm_wheels_json), deps=False)');
  py.globals.delete('spm_wheels_json');
  const code = await fetch('./analysis.py', {cache: 'no-cache'});
  if (!code.ok) throw new Error('解析コードを読み込めませんでした。');
  await py.runPythonAsync(await code.text());
  if (py.runPython('SPM_VERSION') !== version) throw new Error('選択したバージョンと解析エンジンが一致しません。');
  runtime = py;
  return py;
}
self.onmessage = async ({data}) => {
  if (running) return;
  running = true;
  try {
    const py = await initialize(data.spm1dVersion);
    postMessage({type: 'status', text: 'SPM解析を実行しています…'});
    py.globals.set('payload_json', JSON.stringify(data));
    try {
      const output = await py.runPythonAsync('analyze_json(payload_json)');
      postMessage({type: 'result', result: JSON.parse(output)});
    } finally {
      py.globals.delete('payload_json');
    }
  } catch(error) {postMessage({type: 'error', text: String(error.message || error)});}
  finally {running = false;}
};
