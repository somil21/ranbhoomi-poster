"""Checks fb_post.py against a pretend Facebook. Nothing real is contacted."""
import datetime as D, http.server, json, os, shutil, subprocess, sys, tempfile, threading, urllib.parse as U
SRC = "C:/Users/somil/Documents/mewar-reels/posts/schedule_posts.json"
PAGE = "1549226734934703"; IST = D.timezone(D.timedelta(hours=5, minutes=30)); S = {}
def reset(): S.clear(); S.update(pages=[PAGE, "999"], me=PAGE, scopes=["pages_manage_posts"], ends=0, data=0, sched=[], reels=[], starts=0, finish=0, limit=99, crash=False, proc="complete", dead=False)
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s, *a): pass
    def r(s, o, c=200):
        b = o if isinstance(o, bytes) else json.dumps(o).encode(); s.send_response(c); s.send_header("Content-Length", str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        u = U.urlparse(s.path); q = dict(U.parse_qsl(u.query))
        if u.path.endswith(".mp4"):
            if S.get("busy", 0) > 0: S["busy"] -= 1; return s.r({}, 503)
            return s.r(b"x" * 200000) if not S.get("gone") else s.r({}, 404)
        if S["dead"]: return s.r({"error": {"message": "Session expired", "code": 190}}, 400)
        if u.path == "/me/accounts": assert q["access_token"] == "USERKEY"; return s.r({"data": [{"id": p, "access_token": "PAGEKEY" if p == PAGE else "OTHERKEY"} for p in S["pages"]]})
        assert q["access_token"] == "PAGEKEY"
        if u.path == "/me": s.r({"id": S["me"]})
        elif u.path == "/debug_token": s.r({"data": {"scopes": S["scopes"], "expires_at": S["ends"], "data_access_expires_at": S["data"]}})
        elif u.path in (f"/{PAGE}/scheduled_posts", f"/{PAGE}/video_reels"):
            L = S["sched"] if "scheduled" in u.path else S["reels"]; i = int(q.get("after", 0)); o = {"data": L[i:i+3]}
            if i + 3 < len(L): o["paging"] = {"next": "x", "cursors": {"after": str(i + 3)}}
            s.r(o)
        else: s.r({"status": {"video_status": "error" if S["proc"] == "error" else "ready", "processing_phase": {"status": S["proc"]}}})
    def do_POST(s):
        b = s.rfile.read(int(s.headers["Content-Length"]))
        if s.path.startswith("/up/"): assert s.headers["Authorization"] == "OAuth PAGEKEY" and len(b) == int(s.headers["file_size"]) == 200000; return s.r({"success": True})
        q = dict(U.parse_qsl(b.decode())); assert s.path == f"/{PAGE}/video_reels" and q["access_token"] == "PAGEKEY"
        if q["upload_phase"] == "start":
            S["starts"] += 1
            if S["starts"] > S["limit"]: return s.r({"error": {"message": "limit", "code": 613}}, 400)
            return s.r({"video_id": f"v{S['starts']}", "upload_url": f"{B}/up/{S['starts']}"})
        S["finish"] += 1
        if S["crash"]: return s.r({"error": {"message": "oops"}}, 500)
        assert q["video_state"] == "SCHEDULED" and q["is_ai_generated"] == "true"
        S["last"] = q; S["got"] = S.get("got", []) + [q]; s.r({"success": True})
h = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=h.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{h.server_port}"
E = json.load(open(SRC, encoding="utf-8"))["episodes"]; T = tempfile.mkdtemp(); shutil.copy("fb_post.py", T)
json.dump({str(int(k[2:])): dict(video=f"{B}/{k}.mp4", fb_text=v["facebook"]) for k, v in E.items()}, open(T + "/posts.json", "w", encoding="utf-8"))
def new():
    reset()
    for f in ("fb_key.enc", "fb_done.json"):
        if os.path.exists(f"{T}/{f}"): os.remove(f"{T}/{f}")
def run(now, mode="post", key="USERKEY"):
    e = dict(os.environ, FB_API=B, FB_RUPLOAD=B + "/up/", FB_WAIT="0.01", FB_KEY=key, NOW=now, MODE=mode, PYTHONUTF8="1", RETRY="0.01")
    r = subprocess.run([sys.executable, T + "/fb_post.py"], env=e, capture_output=True, text=True, encoding="utf-8"); o = r.stdout + r.stderr
    assert "USERKEY" not in o and "PAGEKEY" not in o and "access_token" not in o and "Traceback" not in o, "key shown or crash: " + o[-900:].replace("USERKEY", "*").replace("PAGEKEY", "*")
    return o, r.returncode
fails = 0
def ok(name, c, o=""):
    global fails; fails += not c; print("ok  " if c else "FAIL", name, "" if c else o)
texts = lambda: [g["description"] for g in S.get("got", [])]
A, L = "2026-12-28T09:37:00+05:30", "2027-01-10T09:37:00+05:30"
new(); o, c = run(A, key=""); ok("no key yet: quiet, does nothing", c == 0 and "not switched on" in o and S["starts"] == 0, o)
o, c = run(A, "test"); ok("test mode uploads nothing", c == 0 and "TEST OK" in o and "[30]" in o and S["starts"] == 0, o)
enc = open(T + "/fb_key.enc").read(); ok("saved Page key is encrypted", "PAGEKEY" not in enc and len(enc) > 20)
o, c = run(A); g = S.get("last", {}); ok("28 Dec: only part 30, for 25 Jan 7:30 PM India, exact text", c == 0 and texts() == [E["ep30"]["facebook"]] and int(g["scheduled_publish_time"]) == int(D.datetime(2027, 1, 25, 19, 30, tzinfo=IST).timestamp()), o)
o, c = run(A); ok("second run adds nothing twice", c == 0 and len(texts()) == 1, o)
for _ in range(5): o, c = run(L)
ok("10 Jan: goes on to part 40, each once, nothing below 30", c == 0 and texts() == [E[f"ep{n}"]["facebook"] for n in range(30, 41)], f"{len(texts())} {o}")
new(); S["reels"] = [{"id": "1", "description": E["ep30"]["facebook"]}]; o, c = run(A); ok("part already on the Page (put there by hand) is skipped", c == 0 and not texts(), o)
new(); S["sched"] = [{"message": f"other {i}"} for i in range(4)] + [{"message": "changed text", "scheduled_publish_time": int(D.datetime(2027, 1, 25, 19, 30, tzinfo=IST).timestamp())}]; o, c = run(A); ok("day already filled is skipped, also on page 2 of the list", c == 0 and not texts(), o)
new(); S["pages"] = ["999"]; o, c = run(A); ok("other Page only: refused", c != 0 and "does not reach" in o and S["starts"] == 0, o)
new(); S["me"] = "999"; o, c = run(A); ok("key of another Page: refused", c != 0 and "another Page" in o and S["starts"] == 0, o)
new(); S["scopes"] = ["pages_show_list"]; o, c = run(A); ok("permission box not ticked: says so", c != 0 and "pages_manage_posts" in o and S["starts"] == 0, o)
new(); S["ends"] = 1799000000; o, c = run(A); ok("key not extended: says so, saves nothing", c != 0 and "Extend" in o and not os.path.exists(T + "/fb_key.enc"), o)
new(); S["dead"] = True; o, c = run(A); ok("dead key: plain message", c != 0 and "Session expired" in o, o)
new(); S["limit"] = 1; o, c = run(L); ok("Facebook limit: stops calmly", c == 0 and len(texts()) == 1, o)
new(); S["crash"] = True; o, c = run(A); S["crash"] = False; o2, c2 = run(A); ok("unclear answer: stops and never uploads that part twice", c != 0 and S["finish"] == 1 and c2 == 0, o + o2)
new(); S["proc"] = "error"; o, c = run(A); ok("bad video: run fails, so GitHub emails", c != 0 and "could not use" in o, o)
new(); S["limit"] = 0; o, c = run("2027-01-24T09:00:00+05:30"); ok("part due soon and stuck: run fails", c != 0 and "30" in o, o)
new(); o, c = run("2027-01-25T21:00:00+05:30"); ok("a passed date is not posted late", c != 0 and E["ep30"]["facebook"] not in texts() and "[30]" in o, o)
new(); S["data"] = int(D.datetime(2026, 12, 30, tzinfo=IST).timestamp()); o, c = run(A); ok("key about to end: uploads, then warns", c != 0 and len(texts()) == 1 and "renewing" in o, o)
new(); S["busy"] = 3; o, c = run(A); ok("GitHub busy for a moment: tries again and uploads", c == 0 and len(texts()) == 1, o)
new(); S["busy"] = 99; o, c = run(A); ok("GitHub busy for long: plain message, nothing sent to Facebook", c != 0 and "too busy" in o and S["starts"] == 0, o)
new(); S["gone"] = True; o, c = run(A); ok("video missing online: says so", c != 0 and "missing online" in o and S["starts"] == 0, o)
shutil.rmtree(T); print("ALL OK" if not fails else f"{fails} FAILED"); sys.exit(bool(fails))
