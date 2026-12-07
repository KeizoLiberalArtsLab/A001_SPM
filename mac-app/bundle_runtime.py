"""Bundle the same pinned Pyodide engines for both offline desktop editions."""
import concurrent.futures
import hashlib
import json
import shutil
import urllib.request
import zipfile
from pathlib import Path

PYODIDE = '0.27.7'
BASE = f'https://cdn.jsdelivr.net/pyodide/v{PYODIDE}/full/'


def download(url, dest, sha=None):
    if not dest.exists():
        print('Downloading', dest.name, flush=True)
        temporary = dest.with_name(dest.name + '.part')
        with urllib.request.urlopen(url, timeout=120) as response, temporary.open('wb') as out:
            shutil.copyfileobj(response, out)
        temporary.replace(dest)
    if sha and hashlib.sha256(dest.read_bytes()).hexdigest() != sha:
        raise RuntimeError('Checksum mismatch: ' + str(dest))
    return dest


def bundle_runtime(site, cache, electron):
    cache.mkdir(exist_ok=True, parents=True)
    config_path = site / 'spm-versions.json'
    config = json.loads(config_path.read_text())
    lock = json.loads(download(BASE + 'pyodide-lock.json', cache / 'pyodide-lock.json').read_text())
    packages = lock['packages']
    selected = set()

    def include(name):
        if name not in selected:
            selected.add(name)
            for dep in packages[name]['depends']:
                include(dep)

    for name in ['numpy', 'scipy', 'matplotlib', 'micropip']:
        include(name)
    for definition in config['versions'].values():
        for name in definition['pyodidePackages']:
            include(name)

    assets = ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']
    jobs = [(BASE + name, cache / name, None) for name in assets]
    for name in sorted(selected):
        p = packages[name]
        jobs.append((BASE + p['file_name'], cache / p['file_name'], p['sha256']))

    wheel_names = set()
    for definition in config['versions'].values():
        definition['localWheels'] = []
        for name, release in definition['wheels'].items():
            with urllib.request.urlopen(f'https://pypi.org/pypi/{name}/{release}/json', timeout=60) as response:
                meta = json.load(response)
            wheel = next(f for f in meta['urls'] if f['filename'].endswith('-none-any.whl'))
            filename = wheel['filename']
            definition['localWheels'].append(filename)
            if filename not in wheel_names:
                wheel_names.add(filename)
                jobs.append((wheel['url'], cache / filename, wheel['digests']['sha256']))

    runtime = site / 'runtime'
    runtime.mkdir(exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for downloaded in pool.map(lambda args: download(*args), jobs):
            shutil.copy2(downloaded, runtime / downloaded.name)
    for filename in sorted(wheel_names):
        with zipfile.ZipFile(runtime / filename) as archive:
            for member in archive.namelist():
                if not member.endswith('/') and 'LICENSE' in Path(member).name.upper():
                    (runtime / (filename.removesuffix('.whl') + '-' + Path(member).name)).write_bytes(archive.read(member))
    config_path.write_text(json.dumps(config, indent=2) + '\n')
    worker_path = site / 'worker.js'
    worker = worker_path.read_text()
    if BASE not in worker:
        raise RuntimeError('Cannot find online runtime URL in worker')
    worker_path.write_text(worker.replace(BASE, './runtime/', 1))
    inventory = {'pyodide': PYODIDE, 'electron': electron, 'spm1dVersions': list(config['versions']),
                 'defaultSpm1d': config['default'], 'packages': sorted(selected), 'wheels': sorted(wheel_names)}
    (runtime / 'runtime-inventory.json').write_text(json.dumps(inventory, indent=2) + '\n')
