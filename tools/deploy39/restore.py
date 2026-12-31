"""Restore only the inventoried local inputs in an isolated checkout, never from a URL."""
from pathlib import Path
import hashlib,sys,json
root=Path(__file__).resolve().parents[2]
def digest(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def restore(folder):
    items=json.loads((root/'inputs.json').read_text())
    pending=[]
    for name,expected in items.items():
        source=folder/name
        target=root/name
        if source.is_symlink() or not source.resolve().is_relative_to(folder) or not source.is_file() or digest(source)!=expected:
            raise ValueError('输入缺失或不匹配 '+name)
        if target.is_symlink() or not target.resolve().is_relative_to(root):raise ValueError('路径不符')
        if target.exists():
            if digest(target)!=expected:raise FileExistsError(name)
        else:pending.append((source,target,expected))
    for source,target,expected in pending:
        data=source.read_bytes()
        if hashlib.sha256(data).hexdigest()!=expected:raise ValueError('输入已变动')
        target.parent.mkdir(parents=True,exist_ok=True)
        with target.open('xb') as out:out.write(data)
    print('PASS verified',len(items),'local inputs, restored',len(pending))
if __name__=='__main__':restore(Path(sys.argv[1]).resolve())
