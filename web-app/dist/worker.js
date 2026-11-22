/* All observations remain in this worker; only runtime packages are downloaded. */
let runtime;
async function initialize() {
  if (runtime) return runtime;
  runtime = (async () => {
    postMessage({type: 'status', text: '解析エンジンを準備しています。初回は数分かかる場合があります…'});
    importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
    const py = await loadPyodide({indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});
    await py.loadPackage(['numpy', 'scipy', 'matplotlib', 'micropip']);
    await py.runPythonAsync('import micropip\nawait micropip.install("spm1d==0.4.54")');
    const response = await fetch('./analysis.py');
    if (!response.ok) throw new Error('解析コードを読み込めませんでした。');
    await py.runPythonAsync(await response.text());
    return py;
  })().catch(error => {runtime = null; throw error;});
  return runtime;
}
self.onmessage = async ({data}) => {
  try {
    const py = await initialize();
    postMessage({type: 'status', text: 'SPM解析を実行しています…'});
    py.globals.set('payload_json', JSON.stringify(data));
    const output = await py.runPythonAsync('analyze_json(payload_json)');
    py.globals.delete('payload_json');
    postMessage({type: 'result', result: JSON.parse(output)});
  } catch(error) {postMessage({type: 'error', text: String(error.message || error)});}
};
