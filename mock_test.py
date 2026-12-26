import http.server,json,threading,os,subprocess,sys,urllib.parse as U,time
P=json.load(open('posts.json',encoding='utf-8')); S=dict(media=[],pub=[],user='ranbhoomigatha')
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def r(s,o,c=200):
        b=json.dumps(o).encode();s.send_response(c);s.end_headers();s.wfile.write(b)
    def do_GET(s):
        u=s.path.split('?')[0]
        if u.endswith('/me/accounts'):s.r({'data':[{'access_token':'X','instagram_business_account':{'id':'8','username':'somebody'}},{'access_token':'NEWKEY'},{'access_token':'NEWKEY','instagram_business_account':{'id':'9','username':S['user']}}]})
        elif u.endswith('/debug_token'):s.r({'data':{'expires_at':S.get('exp',0)}})
        elif u.endswith('/9'):s.r({'username':S['user']})
        elif u.endswith('/9/media'):s.r({'data':[{'caption':c} for c in S['media']]})
        else:s.r({'status_code':'FINISHED'})
    def do_POST(s):
        q=dict(U.parse_qsl(s.rfile.read(int(s.headers['Content-Length'])).decode()))
        if s.path.endswith('publish'):S['media'].insert(0,S['cap']);S['pub'].append(S['cap']);s.r({'id':'2'})
        else:S['cap']=q['caption'];s.r({'id':'1'})
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=h.serve_forever,daemon=True).start()
def run(now,mode='post'):
    e=dict(os.environ,IG_API=f'http://127.0.0.1:{h.server_port}/v23.0',IG_WAIT='0',IG_TOKEN='OLDKEY',NOW=now,MODE=mode,PYTHONUTF8='1')
    r=subprocess.run([sys.executable,'post.py'],env=e,capture_output=True,text=True,encoding='utf-8');return (r.stdout+r.stderr).strip(),r.returncode
if os.path.exists('key.enc'):os.remove('key.enc')
def ok(name,c):print('ok  ' if c else 'FAIL',name)
o,_=run('2026-12-27T18:00:00');ok('before 7:30 PM posts nothing',not S['pub'])
o,_=run('2026-12-27T19:20:00','test');ok('test mode publishes nothing','TEST OK' in o and not S['pub'])
ok('page key saved, encrypted',os.path.exists('key.enc') and 'NEWKEY' not in open('key.enc').read())
o,_=run('2026-12-27T19:33:00');ok('part 1 posted',S['pub']==[P['1']['caption']])
o,_=run('2026-12-27T20:11:00');ok('no double post',len(S['pub'])==1)
o,_=run('2026-12-29T19:33:00');ok('missed part 2 first',S['pub'][-1]==P['2']['caption'])
o,_=run('2026-12-29T20:11:00');ok('then part 3',S['pub'][-1]==P['3']['caption'])
S['user']='other';o,c=run('2026-12-30T19:33:00');ok('other account refused',c and len(S['pub'])==3)
os.remove('key.enc')
o,c=run('2026-12-30T19:33:00');ok('new key without our account refused',c and len(S['pub'])==3 and not os.path.exists('key.enc'))
S['user']='ranbhoomigatha';S['exp']=99;o,c=run('2026-12-30T19:33:00');ok('short-lived key refused',c and 'Extend' in o and not os.path.exists('key.enc'))
