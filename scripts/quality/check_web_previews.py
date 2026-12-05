"""Run both RN Web regression suites with isolated static preview servers."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
from threading import Thread

ROOT=Path(__file__).resolve().parents[2]
servers=[]
try:
    for app,port in [('customer',3010),('admin',3011)]:
        handler=partial(SimpleHTTPRequestHandler,directory=str(ROOT/app/'dist'))
        server=ThreadingHTTPServer(('127.0.0.1',port),handler)
        servers.append(server)
        Thread(target=server.serve_forever,daemon=True).start()
    for script in ['check_expo_previews.py','check_expressive_ui.py']:
        subprocess.run([sys.executable,str(ROOT/'scripts/design'/script)],cwd=ROOT,check=True)
finally:
    for server in servers:
        server.shutdown()
        server.server_close()
