"""Local temperature-only bench gateway. Run python bridge.py COM5."""
import json,sys,threading,time
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
root=Path(__file__).resolve().parent
latest=(None,None)
def parse(raw):
    obj=json.loads(raw)
    if type(obj)!=dict or set(obj)!={'tempC'}:raise ValueError()
    value=obj['tempC']
    if value is not None and (type(value) not in (float,int) or not 0<=value<=50):raise ValueError()
    return value
def read(port):
    global latest
    try:
        while True:
            line=port.readline(128)
            if not line:continue
            try:latest=(parse(line),time.monotonic())
            except (ValueError,UnicodeError):latest=(None,None)
    finally:
        latest=(None,None)
        print('USB closed. Reconnect and restart bridge.')
class App(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        if self.headers.get('Host') not in ('127.0.0.1:8765','localhost:8765'):return self.send_error(403)
        if self.path in ('/','/?usb'):
            content=(root/'index.html').read_bytes();mime='text/html; charset=utf-8'
        elif self.path=='/assets/Welcome.mp4':
            content=(root/'assets/Welcome.mp4').read_bytes();mime='video/mp4'
        elif self.path=='/latest':
            t,at=latest
            content=json.dumps(dict(data=dict(tempC=t),age=None if at is None else int(time.monotonic()-at))).encode();mime='application/json'
        else:return self.send_error(404)
        self.send_response(200);self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(content)));self.end_headers();self.wfile.write(content)
if __name__=='__main__':
    import serial
    with serial.Serial(sys.argv[1],115200,timeout=1) as port:
        threading.Thread(target=read,args=(port,),daemon=True).start()
        print('Open http://127.0.0.1:8765/?usb')
        ThreadingHTTPServer(('127.0.0.1',8765),App).serve_forever()
