"""Audit staged bytes and the allowlist, including after a fresh checkout."""
import hashlib,json,subprocess,re
from pathlib import Path
root=Path(__file__).resolve().parents[2]
# Only the reviewed web tour captures may bypass the UTF-8 source check.
# Bind each capture to its full path and exact bytes, never an extension glob.
GALLERY = {
    'docs/gallery/dashuifa.jpg': 'dd5d7dd3009c0ae2a3ebb737daaf4c6d991323e4d722418aae838bd39e0ae261',
    'docs/gallery/garden-map.jpg': 'a08e36d1c89fd545a971764a35f57975450b163545b53609a04e09bbb4515fc5',
    'docs/gallery/haiyantang.jpg': '5e8c388d5a5da4712f553df409206fc3cbef6dae5d662586f01d3d4f6cf1cb27',
    'docs/gallery/pengdao-yaotai.jpg': '4bb8bd4df151a282d028d7cad93b7bdd2d47ac3edc54b7ddfeb791d46b2c9b7f',
    'docs/gallery/shangxia-tianguang.jpg': 'cc98ed8827ceb375225e18085b20ddc516c10d77d9a3d1919ffd01f0aa37b92c',
    'docs/gallery/water-clock.jpg': 'f12233b7a73451bc0b80aba0a466fa4476d570ebd120e73e2aada2501de04a71',
    'docs/gallery/zhengda-guangming.jpg': '956d017dcca17b7c614c703316c47c270cd0505cfca2146aa0f40f0aced87436',
}
def git(*args):return subprocess.check_output(['git',*args],cwd=root)
def check():
    names=git('ls-files','-z').decode().strip('\0').split('\0')
    allowed=git('show',':source-files.txt').decode().splitlines()
    if sorted(names)!=sorted(allowed):raise ValueError('暂存清单与允许清单不一致')
    inputs=set(json.loads(git('show',':inputs.json')))
    if inputs.intersection(names):raise ValueError('版本库含保留素材')
    markers=[rb'-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----', rb'(?:gh[pousr]_|github_pat_)[A-Za-z0-9_]{24,}',
             rb'AKIA[A-Z0-9]{16}',rb'(?i)https?://[^/\s]+:[^/\s]+@',rb'[A-Za-z0-9+/]{300,}',rb'(?i)(?:/Users/|/Volumes/)[a-z0-9._-]+/']
    total=0
    if not GALLERY.keys() <= set(names):raise ValueError('缺少已核验的漫游截图')
    for name in names:
        if name in GALLERY:
            data=git('show',':'+name)
            if len(data)>350000 or hashlib.sha256(data).hexdigest()!=GALLERY[name]:
                raise ValueError('漫游截图需要重新核验 '+name)
            total+=len(data)
            continue
        if Path(name).suffix.lower() not in {'.js','.mjs','.cjs','.html','.css','.md','.json','.txt','.py','.sql','.conf'} and name!='.gitignore':
            raise ValueError(name)
        data=git('show',':'+name)
        data.decode('utf-8')
        if len(data)>350000 or b'\0' in data or any(re.search(pattern,data) for pattern in markers):
            raise ValueError('需要人工检查 '+name)
        total+=len(data)
    print('PASS Git index, allowlist, gallery hashes, text size, embedded data, private paths and key patterns',len(names),total)
if __name__=='__main__':check()
