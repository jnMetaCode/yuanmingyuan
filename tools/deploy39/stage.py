"""Stage an approved static archive into a new directory. No network or activation."""
import argparse,hashlib,json,os,re,tempfile,zipfile
from pathlib import Path

def digest(payload):return hashlib.sha256(payload).hexdigest()

def stage(archive,destination,community=False):
    policy=json.loads(Path(__file__).with_name('release.json').read_text())
    files=policy['files']
    if destination.exists() or destination.is_symlink():raise FileExistsError('需要一个全新的版本目录')
    if not destination.parent.is_dir():raise ValueError('请先创建版本父目录')
    if archive.is_symlink() or not archive.is_file():raise ValueError('需要本机候选 ZIP 文件')
    with archive.open('rb') as src:
        if hashlib.file_digest(src,'sha256').hexdigest()!=policy['sha256']:raise ValueError('候选包与本次复核的摘要不一致')
        src.seek(0)
        with zipfile.ZipFile(src) as z,tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
            if sorted(z.namelist())!=sorted(files):raise ValueError('文件清单不符')
            folder=Path(tmp)/'web'
            changed=[]
            for name,record in files.items():
                if not re.fullmatch(r'[\w.-]+(?:/[\w.-]+)*',name) or any(s.startswith('.') for s in name.split('/')):
                    raise ValueError('无效发布路径')
                if z.getinfo(name).file_size!=record['bytes']:raise ValueError('文件大小不符')
                data=z.read(name)
                if digest(data)!=record['sha256']:raise ValueError('校验失败 '+name)
                if community and name in ('park/index.html','guide/index.html','feedback/index.html'):
                    old=b'<meta name="ymy-static39" content="offline-notes">'
                    if data.count(b'<head>')!=1 or data.count(old)!=int(name!='guide/index.html') or b'<meta name="ymy-community"' in data:
                        raise ValueError('站点模式不符')
                    data=data.replace(old,b'').replace(b'<head>',b'<head><meta name="ymy-community" content="/community/">')
                    changed.append(name)
                target=folder/name
                target.parent.mkdir(parents=True,exist_ok=True)
                with target.open('xb') as out:out.write(data)
            if community and len(changed)!=3:raise ValueError('共研入口不完整')
            if destination.exists() or destination.is_symlink():raise FileExistsError('目标已存在')
            folder.rename(destination)
    print('PASS',len(files),'files, community pages',len(changed))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('archive',type=Path)
    p.add_argument('destination',type=Path)
    p.add_argument('--community',action='store_true')
    a=p.parse_args()
    stage(a.archive,a.destination,a.community)
