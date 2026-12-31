"""Add the workflow tables only. No private row scans, exports or backfills."""
import argparse, getpass, os, secrets
from pathlib import Path
import pymysql

def upgrade(home,socket,password,fixture=False):
    db,user=('ymy39_sandbox','ymy39_sandbox') if fixture else ('ymy39_community','ymy39_intake')
    if not (home/'connection.json').is_file(): raise RuntimeError('请指定已初始化的配置目录')
    with pymysql.connect(unix_socket=str(socket.resolve()),user='root',password=password,database=db) as con:
        with con.cursor() as c:
            for name in ('workflow.sql','leads.sql'):
                for statement in Path(__file__).with_name(name).read_text().split(';'):
                    if statement.strip(): c.execute(statement)
            c.execute(f"GRANT SELECT,INSERT,DELETE ON {db}.leads TO %s@'localhost'",(user,))
            c.execute(f"GRANT SELECT,INSERT ON {db}.lead_steps TO %s@'localhost'",(user,))
            c.execute(f"GRANT SELECT,INSERT,DELETE,UPDATE (nickname,rank_visible) ON {db}.submitter_info TO %s@'localhost'",(user,))
            c.execute(f"GRANT SELECT,INSERT,DELETE ON {db}.rank_links TO %s@'localhost'",(user,))
            for table in ('contribution_events','model_decisions'):
                c.execute(f"GRANT SELECT,INSERT ON {db}.{table} TO %s@'localhost'",(user,))
    key=home/'editor-key.txt'
    if not key.exists():
        with key.open('x') as f:f.write(secrets.token_urlsafe(32))
    print(db,'workflow ready')

if __name__=='__main__':
    os.umask(0o077)
    parser=argparse.ArgumentParser()
    parser.add_argument('home',type=Path)
    parser.add_argument('socket',type=Path)
    parser.add_argument('--fixture',action='store_true')
    args=parser.parse_args()
    upgrade(args.home,args.socket,getpass.getpass('Local database password: '),args.fixture)
