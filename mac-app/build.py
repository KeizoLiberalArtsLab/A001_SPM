"""Build a self-contained Apple Silicon app; network is used only at build time."""
import plistlib, shutil, subprocess
from pathlib import Path
from bundle_runtime import bundle_runtime, download

ROOT=Path(__file__).resolve().parent
CACHE=ROOT/'cache'; RELEASE=ROOT/'release'; CACHE.mkdir(exist_ok=True); RELEASE.mkdir(exist_ok=True)
ELECTRON='45.5.0'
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
bundle_runtime(site, CACHE, ELECTRON)
with open(contents/'Info.plist','rb') as f:info=plistlib.load(f)
info.update(CFBundleName='SPM Waveform Lab',CFBundleDisplayName='SPM Waveform Lab',CFBundleIdentifier='lab.keizoliberalarts.spmwaveform',CFBundleShortVersionString='1.0.0',CFBundleVersion='1',NSHumanReadableCopyright='SPM Waveform Lab; third-party licenses included in Resources/app/site/runtime.')
with open(contents/'Info.plist','wb') as f:plistlib.dump(info,f)
# Bundle redistribution notices and exact pinned runtime package inventory.
shutil.copy2(stage/'LICENSE',resources/'Electron-LICENSE.txt')
if (stage/'LICENSES.chromium.html').exists():shutil.copy2(stage/'LICENSES.chromium.html',resources/'Chromium-LICENSES.html')
subprocess.run(['codesign','--force','--deep','--sign','-',str(app)],check=True)
print('Built:',app,flush=True)
