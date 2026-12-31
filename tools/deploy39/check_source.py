"""Audit staged bytes and the allowlist, including after a fresh checkout."""
import json,subprocess,re
from pathlib import Path
root=Path(__file__).resolve().parents[2]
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
    for name in names:
        if Path(name).suffix.lower() not in {'.js','.mjs','.cjs','.html','.css','.md','.json','.txt','.py','.sql','.conf'} and name!='.gitignore':
            raise ValueError(name)
        data=git('show',':'+name)
        data.decode('utf-8')
        if len(data)>350000 or b'\0' in data or any(re.search(pattern,data) for pattern in markers):
            raise ValueError('需要人工检查 '+name)
        total+=len(data)
    print('PASS Git index, allowlist, text size, embedded data, private paths and key patterns',len(names),total)
if __name__=='__main__':check()
