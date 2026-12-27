"""Checks yt_post.py against a pretend YouTube. Nothing real is contacted."""
import http.server, json, os, subprocess, sys, threading, urllib.parse as U, tempfile, shutil
SRC = "C:/Users/somil/Documents/mewar-reels/posts/schedule_posts.json"
CH = "UCuG5vERWy9Lx0mWDs_u2Tpg"; S = {}
def reset(): S.clear(); S.update(ch=[CH], vids=[], limit=99, bad=False, badtoken=False, starts=0, day=0)
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s, *a): pass
    def r(s, o, c=200, h={}):
        b = o if isinstance(o, bytes) else json.dumps(o).encode(); s.send_response(c)
        for k, v in h.items(): s.send_header(k, v)
        s.send_header("Content-Length", str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        u = U.urlparse(s.path); q = dict(U.parse_qsl(u.query))
        if u.path.endswith(".mp4"):
            if S.get("busy", 0) > 0: S["busy"] -= 1; return s.r({}, 503)
            return s.r(b"x" * 200000) if not S.get("gone") else s.r({}, 404)
        assert s.headers["Authorization"] == "Bearer AT"
        if u.path.endswith("/channels"): s.r({"items": [{"id": c, "contentDetails": {"relatedPlaylists": {"uploads": "UU"}}} for c in S["ch"]]})
        elif u.path.endswith("/playlistItems"):
            i = int(q.get("pageToken", 0)); o = {"items": [{"snippet": {"title": v["snippet"]["title"], "resourceId": {"videoId": str(n)}}} for n, v in list(enumerate(S["vids"]))[i:i+7]]}
            if i + 7 < len(S["vids"]): o["nextPageToken"] = str(i + 7)
            s.r(o)
        else: s.r({"items": [S["vids"][int(i)] for i in q["id"].split(",")]})
    def do_POST(s):
        b = s.rfile.read(int(s.headers["Content-Length"]))
        if s.path == "/token": return s.r({"error": "invalid_grant"}, 400) if S["badtoken"] else s.r({"access_token": "AT"})
        S["starts"] += 1
        if S["day"] >= S["limit"]: return s.r({"error": {"message": "limit", "errors": [{"reason": "uploadLimitExceeded"}]}}, 400)
        S["next"] = json.loads(b); s.r({}, 200, {"Location": f"http://127.0.0.1:{h.server_port}/put"})
    def do_PUT(s):
        n = len(s.rfile.read(int(s.headers["Content-Length"]))); assert n == 200000
        v = S["next"]; S["vids"].insert(0, v); S["day"] += 1
        s.r({"status": {"privacyStatus": "private"}} if S["bad"] else v)
h = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=h.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{h.server_port}"
E = json.load(open(SRC, encoding="utf-8"))["episodes"]; T = tempfile.mkdtemp(); shutil.copy("yt_post.py", T)
json.dump({str(int(k[2:])): dict(video=f"{B}/{k}.mp4", yt_title=v["youtube_title"], yt_description=v["youtube_description"]) for k, v in E.items()}, open(T + "/posts.json", "w", encoding="utf-8"))
def seed(n, title=None): 
    import datetime as D
    S["vids"].insert(0, {"snippet": {"title": title or E[f"ep{n:02d}"]["youtube_title"]}, "status": {"privacyStatus": "private", "publishAt": (D.datetime(2026, 12, 26, 14) + D.timedelta(days=n)).strftime("%Y-%m-%dT%H:%M:%SZ")}})
def run(now, mode="post", key='{"client_id":"a","client_secret":"SEC","refresh_token":"REF"}'):
    e = dict(os.environ, YT_API=B, YT_TOKEN_URL=B + "/token", YT_KEY=key, NOW=now, MODE=mode, PYTHONUTF8="1", RETRY="0.01")
    r = subprocess.run([sys.executable, T + "/yt_post.py"], env=e, capture_output=True, text=True, encoding="utf-8"); o = r.stdout + r.stderr
    assert "SEC" not in o and "REF" not in o and "Bearer" not in o, "key shown!"
    return o, r.returncode
fails = 0
def ok(name, c, o=""):
    global fails; fails += not c; print("ok  " if c else "FAIL", name, "" if c else o)
def up(): return [v["snippet"]["title"] for v in S["vids"]]
def ten(): 
    reset()
    for n in range(1, 11): seed(n)
A = "2026-12-28T09:07:00+05:30"
ten(); o, c = run(A, key=""); ok("no key yet: quiet, does nothing", c == 0 and len(S["vids"]) == 10, o)
o, c = run(A, "test"); ok("test mode uploads nothing", c == 0 and "TEST OK" in o and S["starts"] == 0, o)
o, c = run(A); ok("first run adds parts 11 to 15", c == 0 and up()[:5] == [E[f"ep{n}"]["youtube_title"] for n in (15, 14, 13, 12, 11)], o)
v = S["vids"][4]; ok("part 11 is private until 6 Jan 7:30 PM India, text exact, not for kids", v["status"] == {"privacyStatus": "private", "publishAt": "2027-01-06T14:00:00Z", "selfDeclaredMadeForKids": False} and v["snippet"]["description"] == E["ep11"]["youtube_description"] and v["snippet"]["categoryId"] == "27")
o, c = run(A); o, c = run(A); n = len(S["vids"]); o, c = run(A); ok("fills up to 21 days ahead, then stops; nothing twice", c == 0 and len(S["vids"]) == n == len(set(up())) == 22, f"{n} {o}")
ten(); seed(11, "A title changed by hand"); o, c = run(A); ok("renamed part is not uploaded again", E["ep11"]["youtube_title"] not in up() and c == 0, o)
ten(); S["limit"] = 2; o, c = run(A); ok("daily limit: stops calmly, goes on later", c == 0 and len(S["vids"]) == 12 and S["starts"] == 3, o)
ten(); S["ch"] = ["UCother"]; o, c = run(A); ok("other channel refused", c != 0 and "another channel" in o and S["starts"] == 0, o)
ten(); S["badtoken"] = True; o, c = run(A); ok("dead key says so plainly", c != 0 and "no longer works" in o, o)
ten(); S["bad"] = True; o, c = run(A); ok("date not accepted: stops after one", c != 0 and S["starts"] == 1, o)
ten(); S["limit"] = 0; o, c = run("2027-01-05T09:00:00+05:30"); ok("part due soon and stuck: run fails, so GitHub emails", c != 0 and "[11" in o, o)
ten(); o, c = run("2027-01-06T20:00:00+05:30"); ok("a passed date is not posted late", c != 0 and E["ep11"]["youtube_title"] not in up() and "[11]" in o, o)
ten(); S["busy"] = 3; o, c = run(A); ok("GitHub busy for a moment: tries again and uploads", c == 0 and len(S["vids"]) == 15, o)
ten(); S["busy"] = 99; o, c = run(A); ok("GitHub busy for long: plain message, nothing sent to YouTube", c != 0 and "too busy" in o and S["starts"] == 0, o)
shutil.rmtree(T); print("ALL OK" if not fails else f"{fails} FAILED"); sys.exit(bool(fails))
