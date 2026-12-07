"""Package Windows x64/ARM64 using the verified offline Mac app's web payload.
Run on macOS after mac-app/build.py. No Windows VM or compiler is required.
"""
import argparse
import hashlib
import json
import shutil
import struct
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT.parent
MAC = PROJECT / 'mac-app'
SOURCE = MAC / 'release/SPM Waveform Lab.app/Contents/Resources/app'
CACHE = ROOT / 'cache'
RELEASE = ROOT / 'release'
VERSION = '1.1.0'
ELECTRON = '45.5.0'

def download(url, dest, sha=None):
    if not dest.exists():
        print('Downloading', dest.name, flush=True)
        with urllib.request.urlopen(url, timeout=120) as response, dest.with_suffix('.part').open('wb') as out:
            shutil.copyfileobj(response, out)
        dest.with_suffix('.part').replace(dest)
    if sha and hashlib.sha256(dest.read_bytes()).hexdigest() != sha:
        raise RuntimeError(f'Checksum mismatch: {dest}')
    return dest

def build(arch):
    archive_name = f'electron-v{ELECTRON}-win32-{arch}.zip'
    sums = download(f'https://github.com/electron/electron/releases/download/v{ELECTRON}/SHASUMS256.txt', CACHE / f'electron-{ELECTRON}-checksums.txt').read_text()
    expected = next(line.split()[0] for line in sums.splitlines() if line.split()[-1].lstrip('*') == archive_name)
    archive = download(f'https://github.com/electron/electron/releases/download/v{ELECTRON}/{archive_name}', CACHE / archive_name, expected)
    folder = RELEASE / f'SPM-Waveform-Lab-{VERSION}-win-{arch}'
    if folder.exists():
        shutil.rmtree(folder)
    folder.mkdir()
    with zipfile.ZipFile(archive) as z:
        if z.testzip():
            raise RuntimeError('Electron archive is corrupt')
        z.extractall(folder)
    exe = folder / 'SPM Waveform Lab.exe'
    (folder / 'electron.exe').rename(exe)
    data = exe.read_bytes()
    pe_offset = struct.unpack_from('<I', data, 0x3c)[0]
    assert data[pe_offset:pe_offset + 4] == b'PE\0\0'
    assert struct.unpack_from('<H', data, pe_offset + 4)[0] == {'x64': 0x8664, 'arm64': 0xaa64}[arch]
    target = folder / 'resources/app'
    shutil.copytree(SOURCE, target)
    package = json.loads((target / 'package.json').read_text())
    package['description'] = 'Offline SPM Waveform Lab for Windows'
    (target / 'package.json').write_text(json.dumps(package, indent=2) + '\n')
    shutil.copy2(ROOT / 'README.txt', folder / 'README.txt')
    shutil.copy2(ROOT / 'offline-test.cmd', folder / 'offline-test.cmd')
    # Record the payload exactly as distributed, including DLLs and licenses.
    manifest = {str(p.relative_to(folder)).replace('\\', '/'): hashlib.sha256(p.read_bytes()).hexdigest()
                for p in sorted(folder.rglob('*')) if p.is_file()}
    (folder / 'SHA256SUMS.json').write_text(json.dumps(manifest, indent=2) + '\n')
    zip_path = RELEASE / f'{folder.name}.zip'
    with zipfile.ZipFile(zip_path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for p in sorted(folder.rglob('*')):
            if p.is_file():
                z.write(p, p.relative_to(RELEASE))
    with zipfile.ZipFile(zip_path) as z:
        assert z.testzip() is None
        assert f'{folder.name}/SPM Waveform Lab.exe' in z.namelist()
    zip_path.with_suffix('.zip.sha256').write_text(hashlib.sha256(zip_path.read_bytes()).hexdigest() + '  ' + zip_path.name + '\n')
    print('Built and verified:', zip_path, flush=True)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--arch', choices=['x64', 'arm64', 'both'], default='both')
    args = parser.parse_args()
    if not (SOURCE / 'site/runtime/runtime-inventory.json').is_file():
        raise SystemExit('Run python3 mac-app/build.py first to prepare the offline payload.')
    inventory = json.loads((SOURCE / 'site/runtime/runtime-inventory.json').read_text())
    configs = json.loads((PROJECT / 'web-app/dist/spm-versions.json').read_text())
    bundled = json.loads((SOURCE / 'site/spm-versions.json').read_text())
    assert inventory['electron'] == ELECTRON and inventory['defaultSpm1d'] == configs['default']
    assert inventory['spm1dVersions'] == list(configs['versions'])
    for version, definition in configs['versions'].items():
        assert bundled['versions'][version]['wheels'] == definition['wheels']
        assert all((SOURCE / 'site/runtime' / name).is_file() for name in bundled['versions'][version]['localWheels'])
    worker = (SOURCE / 'site/worker.js').read_text()
    assert 'https://' not in worker and 'deps=False' in worker
    # Ensure desktop sources have not changed since the tested payload was built.
    for name in ['main.cjs', 'smoke.js']:
        assert (SOURCE / name).read_bytes() == (MAC / name).read_bytes(), f'Rebuild Mac payload: {name}'
    CACHE.mkdir(exist_ok=True)
    RELEASE.mkdir(exist_ok=True)
    for arch in ['x64', 'arm64'] if args.arch == 'both' else [args.arch]:
        build(arch)

if __name__ == '__main__':
    main()
