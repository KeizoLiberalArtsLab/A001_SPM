"""Build a self-contained Apple Silicon app; network is used only at build time."""
import concurrent.futures, hashlib, json, os, plistlib, shutil, subprocess, urllib.request, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parent
CACHE=ROOT/'cache'; RELEASE=ROOT/'release'; CACHE.mkdir(exist_ok=True); RELEASE.mkdir(exist_ok=True)
PYODIDE='0.27.7'; ELECTRON='45.5.0'; BASE=f'https://cdn.jsdelivr.net/pyodide/v{PYODIDE}/full/'
def download(url,dest,sha=None):
    if not dest.exists():
        print('Downloading',dest.name,flush=True)
        with urllib.request.urlopen(url) as r, open(str(dest)+'.part','wb') as f: shutil.copyfileobj(r,f)
        Path(str(dest)+'.part').rename(dest)
    if sha and hashlib.sha256(dest.read_bytes()).hexdigest()!=sha: raise RuntimeError('Checksum mismatch: '+str(dest))
    return dest
lock=json.loads(download(BASE+'pyodide-lock.json',CACHE/'pyodide-lock.json').read_text())
packages=lock['packages']; selected=set()
def include(name):
    if name in selected:return
    selected.add(name)
    for dep in packages[name]['depends']:include(dep)
for name in ['numpy','scipy','matplotlib','micropip']:include(name)
files=['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json']
jobs=[(BASE+name,CACHE/name,None) for name in files]
for name in sorted(selected):
    p=packages[name];jobs.append((BASE+p['file_name'],CACHE/p['file_name'],p['sha256']))
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:list(pool.map(lambda args:download(*args),jobs))
meta=json.loads(urllib.request.urlopen('https://pypi.org/pypi/spm1d/0.4.54/json').read())
wheel=next(f for f in meta['urls'] if f['filename'].endswith('.whl'))
wheelpath=download(wheel['url'],CACHE/wheel['filename'],wheel['digests']['sha256'])
electronfile=f'electron-v{ELECTRON}-darwin-arm64.zip'
checks=download(f'https://github.com/electron/electron/releases/download/v{ELECTRON}/SHASUMS256.txt',CACHE/f'electron-{ELECTRON}-checksums.txt').read_text()
sha=next(line.split()[0] for line in checks.splitlines() if line.split()[-1].lstrip('*')==electronfile)
electronzip=download(f'https://github.com/electron/electron/releases/download/v{ELECTRON}/{electronfile}',CACHE/electronfile,sha)
app=RELEASE/'SPM Waveform Lab.app'
if app.exists():shutil.rmtree(app)
stage=ROOT/'build';stage.mkdir(exist_ok=True)
subprocess.run(['ditto','-x','-k',str(electronzip),str(stage)],check=True)
shutil.move(str(stage/'Electron.app'),str(app))
contents=app/'Contents';resources=contents/'Resources';target=resources/'app';target.mkdir()
for name in ['package.json','main.cjs','smoke.js']:shutil.copy2(ROOT/name,target/name)
site=target/'site';shutil.copytree(ROOT.parent/'web-app'/'dist',site)
# Desktop-only text changes; the browser edition remains unchanged.
replacements={
 '初回の解析ではエンジンの読み込みに時間がかかります。インターネット接続が必要です。':'解析エンジンはアプリに同梱されています。インターネット接続は不要です。',
 'The first analysis takes time to load the engine. An internet connection is required.':'The analysis engine is bundled with this app. No internet connection is required.',
 'La prima analisi richiede tempo per caricare il motore. È necessaria una connessione Internet.':'Il motore di analisi è incluso nell’app. Non è necessaria una connessione Internet.',
 '解析エンジンを起動できませんでした。インターネット接続を確認して再実行してください。':'解析エンジンを起動できませんでした。アプリを再起動してください。',
 'The analysis engine could not start. Check your internet connection and try again.':'The analysis engine could not start. Restart the app and try again.',
 'Impossibile avviare il motore di analisi. Controlla la connessione Internet e riprova.':'Impossibile avviare il motore di analisi. Riavvia l’app e riprova.'
}
for name in ['index.html','app.js','translations.mjs']:
    f=site/name;text=f.read_text()
    for old,new in replacements.items():text=text.replace(old,new)
    f.write_text(text)
py=site/'runtime';py.mkdir()
for _,f,_ in jobs:shutil.copy2(f,py/f.name)
shutil.copy2(wheelpath,py/wheelpath.name)
worker=(site/'worker.js').read_text().replace("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js","./runtime/pyodide.js").replace("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/","./runtime/")
old="    await py.runPythonAsync('import micropip\\nawait micropip.install(\"spm1d==0.4.54\")');"
new="    const wheelURL = new URL('./runtime/"+wheelpath.name+"', self.location.href).href;\n    await py.runPythonAsync('import micropip\\nawait micropip.install(' + JSON.stringify(wheelURL) + ', deps=False)');"
assert old in worker
worker=worker.replace(old,new).replace('/* All observations remain in this worker; only runtime packages are downloaded. */','/* Offline desktop build: all runtime files are bundled locally. */')
(site/'worker.js').write_text(worker)
with open(contents/'Info.plist','rb') as f:info=plistlib.load(f)
info.update(CFBundleName='SPM Waveform Lab',CFBundleDisplayName='SPM Waveform Lab',CFBundleIdentifier='lab.keizoliberalarts.spmwaveform',CFBundleShortVersionString='1.0.0',CFBundleVersion='1',NSHumanReadableCopyright='SPM Waveform Lab; third-party licenses included in Resources/app/site/runtime.')
with open(contents/'Info.plist','wb') as f:plistlib.dump(info,f)
# Bundle redistribution notices and exact pinned runtime package inventory.
shutil.copy2(stage/'LICENSE',resources/'Electron-LICENSE.txt')
if (stage/'LICENSES.chromium.html').exists():shutil.copy2(stage/'LICENSES.chromium.html',resources/'Chromium-LICENSES.html')
(py/'runtime-inventory.json').write_text(json.dumps({'pyodide':PYODIDE,'electron':ELECTRON,'spm1d':'0.4.54','packages':sorted(selected)},indent=2))
with zipfile.ZipFile(wheelpath) as z:
    for name in z.namelist():
        if 'LICENSE' in name.upper(): (py/('spm1d-'+Path(name).name)).write_bytes(z.read(name))
subprocess.run(['codesign','--force','--deep','--sign','-',str(app)],check=True)
print('Built:',app,flush=True)
