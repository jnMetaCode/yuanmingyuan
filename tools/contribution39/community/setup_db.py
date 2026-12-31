"""One-time initialization. Never migrate or reset an existing database."""
import argparse, getpass, json, os, secrets
from pathlib import Path
import pymysql

def provision(home, socket, password, tasks, fixture=False):
    db,user=('ymy39_sandbox','ymy39_sandbox') if fixture else ('ymy39_community','ymy39_intake')
    pin=secrets.token_hex(32)
    home.mkdir(mode=0o700,parents=True,exist_ok=False)
    config=dict(unix_socket=str(socket.resolve()),database=db,user=user,password=pin)
    with (home/'connection.json').open('x') as f:
        json.dump(config,f)
    (home/'review-key.txt').write_text(secrets.token_urlsafe(32))
    with pymysql.connect(user='root',unix_socket=config['unix_socket'],password=password,charset='utf8mb4') as conn:
        with conn.cursor() as cur:
            cur.execute(f'CREATE DATABASE {db} CHARACTER SET utf8mb4')
            conn.select_db(db)
            for ddl in Path(__file__).with_name('schema.sql').read_text().split(';'):
                if ddl.strip(): cur.execute(ddl)
            cur.executemany('INSERT INTO tasks VALUES (%s,%s,%s,%s)',[(k,*v) for k,v in tasks.items()])
            conn.commit()
            cur.execute("CREATE USER %s@'localhost' IDENTIFIED BY %s",(user,pin))
            for table,priv in [('tasks','SELECT'),('visitors','SELECT,INSERT'),('submissions','SELECT,INSERT,DELETE'),
                               ('attachments','SELECT,INSERT'),('reviews','SELECT,INSERT,UPDATE (listed)'),('catalog','SELECT')]:
                cur.execute(f"GRANT {priv} ON {db}.{table} TO %s@'localhost'",(user,))
    from migrate import upgrade
    upgrade(home,socket,password,fixture)
    print(db,len(tasks),'tasks')

if __name__=='__main__':
    os.umask(0o077)
    p=argparse.ArgumentParser()
    p.add_argument('home',type=Path)
    p.add_argument('socket',type=Path)
    p.add_argument('tasks',type=Path)
    p.add_argument('--fixture',action='store_true')
    args=p.parse_args()
    provision(args.home,args.socket,getpass.getpass('Local MySQL bootstrap password: '),
              json.loads(args.tasks.read_text()),args.fixture)
