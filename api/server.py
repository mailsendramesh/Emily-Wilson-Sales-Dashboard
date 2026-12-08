from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sqlite3, json, datetime, os
DB=Path(__file__).with_name('sales.sqlite')
class Handler(BaseHTTPRequestHandler):
 def send(self, code, data):
  self.send_response(code); self.send_header('Content-Type','application/json'); self.send_header('Access-Control-Allow-Origin','*'); self.send_header('Access-Control-Allow-Headers','Content-Type'); self.send_header('Access-Control-Allow-Methods','GET, POST, OPTIONS'); self.end_headers(); self.wfile.write(json.dumps(data).encode())
 def do_OPTIONS(self): self.send(200,{})
 def do_GET(self):
  with sqlite3.connect(DB) as db:
   db.row_factory=sqlite3.Row
   rows=[dict(x) for x in db.execute('select * from transactions order by date desc,id desc')]
  if self.path=='/api/transactions': self.send(200,rows)
  elif self.path=='/api/metrics':
   paid=[x for x in rows if x['status']=='Paid']; self.send(200,dict(revenue=sum(x['amount'] for x in paid),transactions=len(rows),pending=sum(x['status']=='Pending' for x in rows),average=round(sum(x['amount'] for x in paid)/len(paid),2) if paid else 0))
  else: self.send(404,{'error':'Not found'})
 def do_POST(self):
  if self.path!='/api/transactions': return self.send(404,{'error':'Not found'})
  try:
   data=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
   keys=('id','date','customer','amount','status','channel'); v=[data[k] for k in keys]
   if not all(isinstance(data[k],str) and data[k].strip() for k in ('id','customer')) or type(data['amount']) is not int or data['amount']<=0 or data['status'] not in ('Paid','Pending','Refunded') or data['channel'] not in ('Online','Retail','Partner'): raise ValueError()
   datetime.date.fromisoformat(data['date'])
   with sqlite3.connect(DB) as db: db.execute('insert into transactions values (?,?,?,?,?,?)',v)
   self.send(201,data)
  except sqlite3.IntegrityError: self.send(409,{'error':'Duplicate ID'})
  except (ValueError,KeyError,TypeError): self.send(400,{'error':'Invalid event'})
if __name__ == '__main__':
    port = int(os.environ.get('PORT', '8765'))
    server = ThreadingHTTPServer(('127.0.0.1', port), Handler)

    print(f"API server running on port {port}")
    server.serve_forever()
