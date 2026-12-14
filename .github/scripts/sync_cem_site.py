import concurrent.futures, hashlib, json, pathlib, subprocess, urllib.parse, urllib.request, time
manifest = json.loads(pathlib.Path('.github/cem-site-manifest.json').read_text())
base = manifest['site']
def sha(data):
    return hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
def download(item):
    target = pathlib.Path(item['path'])
    if target.is_absolute() or '..' in target.parts: raise ValueError('Invalid path')
    if target.is_file() and sha(target.read_bytes()) == item['sha']: return
    for attempt in range(3):
        try:
            request=urllib.request.Request(base + urllib.parse.quote(item['path']), headers={'User-Agent':'CEM-site-transfer/1.0'})
            with urllib.request.urlopen(request, timeout=120) as response: data=response.read()
            if sha(data) != item['sha']: raise ValueError('Checksum mismatch: '+item['path'])
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            return
        except Exception:
            if attempt == 2: raise
            time.sleep(2 * (attempt+1))
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    list(pool.map(download,manifest['download']))
for item in manifest['files']:
    path=pathlib.Path(item['path'])
    if not path.is_file() or sha(path.read_bytes()) != item['sha']: raise ValueError('Verification failed: '+item['path'])
print('Verified',len(manifest['files']),'files against published source',manifest['source_commit'])
subprocess.run(['git','config','user.name','github-actions[bot]'], check=True)
subprocess.run(['git','config','user.email','41898282+github-actions[bot]@users.noreply.github.com'], check=True)
subprocess.run(['git','add','--']+[x['path'] for x in manifest['files']], check=True)
if subprocess.run(['git','diff','--cached','--quiet']).returncode != 0:
    subprocess.run(['git','commit','-m','Sincronizar documentos e recursos da versão publicada em 14/12/2026'],check=True)
    subprocess.run(['git','push','origin','HEAD'],check=True)
