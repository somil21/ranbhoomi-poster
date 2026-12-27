"""Run once on your own PC. Opens Google's sign-in, then puts the YouTube key on the clipboard, ready to paste into GitHub as YT_KEY.
The key is never shown on screen or saved to a file."""
import base64, glob, hashlib, http.server, json, os, secrets, subprocess, sys, urllib.parse, urllib.request, webbrowser
CHANNEL = "UCuG5vERWy9Lx0mWDs_u2Tpg"
SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"]

files = sorted(glob.glob(os.path.join(os.path.expanduser("~"), "Downloads", "client_secret*.json")), key=os.path.getmtime)
if not files: sys.exit("I can't find the file from Google. Download it first; it goes to your Downloads folder and starts with client_secret.")
c = json.load(open(files[-1], encoding="utf-8")).get("installed")
if not c: sys.exit("That file is for the wrong type. In Google, choose 'Desktop app' as the type, then download again.")

got, state, verifier = {}, secrets.token_urlsafe(24), secrets.token_urlsafe(64)
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(self.path).query))
        ok = q.get("state") == state
        if ok: got.update(q)
        self.send_response(200 if ok else 404); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers()
        if ok: self.wfile.write(b"<h2>Done. You can close this tab and go back to the black window.</h2>")
    def log_message(self, *a): pass
srv = http.server.HTTPServer(("127.0.0.1", 0), H); srv.timeout = 300
back = f"http://127.0.0.1:{srv.server_port}"
url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode(dict(client_id=c["client_id"], redirect_uri=back, response_type="code",
    scope=" ".join(SCOPES), access_type="offline", prompt="consent select_account", state=state, code_challenge_method="S256",
    code_challenge=base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()))
print("Your browser is opening. Sign in and choose the channel RANBHOOMI GATHA (not Lafzon Ki Virasat). Tick both boxes.")
webbrowser.open(url)
for _ in range(5):
    if got: break
    srv.handle_request()
if "code" not in got: sys.exit("Google did not give permission. Nothing was saved. Please run this again.")
r = json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", urllib.parse.urlencode(dict(code=got["code"], client_id=c["client_id"],
    client_secret=c["client_secret"], redirect_uri=back, grant_type="authorization_code", code_verifier=verifier)).encode(), timeout=60))
if not set(SCOPES) <= set(r.get("scope", "").split()) or "refresh_token" not in r: sys.exit("A box was left unticked. Please run this again and tick both boxes.")
req = urllib.request.Request("https://www.googleapis.com/youtube/v3/channels?part=id&mine=true", headers={"Authorization": "Bearer " + r["access_token"]})
if [i["id"] for i in json.load(urllib.request.urlopen(req, timeout=60)).get("items", [])] != [CHANNEL]:
    sys.exit("That was the wrong channel. Nothing was saved. Run this again and choose Ranbhoomi Gatha.")
key = json.dumps(dict(client_id=c["client_id"], client_secret=c["client_secret"], refresh_token=r["refresh_token"]))
subprocess.run("clip", input=key.encode("ascii"), check=True, shell=True)
print("\nRight channel. The key is copied.\nNow the GitHub page opens: put YT_KEY as the name, click the big box, press Ctrl+V, then click 'Add secret'.")
webbrowser.open("https://github.com/somil21/ranbhoomi-poster/settings/secrets/actions/new")
