"""Posts the day's Ranbhoomi Gatha reel on Instagram. Part N belongs to 26 Dec 2026 + N days, 7:30 PM India time.
MODE=post (default) posts at most one part. MODE=test prepares a reel at Instagram but never publishes it."""
import datetime as D, json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
API = os.environ.get("IG_API", "https://graph.facebook.com/v23.0")
WAIT = float(os.environ.get("IG_WAIT", "10"))
IST = D.timezone(D.timedelta(hours=5, minutes=30))
ACCOUNT = "ranbhoomigatha"
HERE = os.path.dirname(os.path.abspath(__file__))
SECRET = os.environ.get("IG_TOKEN", "").strip()
ENC = os.path.join(HERE, "key.enc")

def crypt(data, decrypt=False):
    # The renewed key is kept in the repository only in encrypted form; the pasted secret is the password.
    cmd = ["openssl", "enc", "-aes-256-cbc", "-pbkdf2", "-iter", "200000", "-a", "-A", "-pass", "env:IG_TOKEN"] + (["-d"] if decrypt else ["-salt"])
    return subprocess.run(cmd, input=data.encode(), capture_output=True, check=True).stdout.decode()

def call(method, url, **p):
    body = urllib.parse.urlencode(p)
    req = urllib.request.Request(url + ("?" + body if method == "GET" else ""), data=body.encode() if method == "POST" else None, method=method)
    try:
        return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e:
        try: err = json.load(e).get("error", {})
        except Exception: err = {}
        raise SystemExit(f"Instagram refused ({e.code}): {err.get('message', 'no details')}")   # never print the url: it holds the key

def token():
    """Returns (Page key, Instagram id). The pasted key is swapped once for the Page's own key, which has no fixed end date."""
    if not SECRET: raise SystemExit("The IG_TOKEN secret is missing.")
    if os.path.exists(ENC):
        try:
            k = json.loads(crypt(open(ENC).read(), True)); return k["t"], k["ig"]
        except Exception: print("Saved key does not match the pasted one: using the pasted one.")
    pages = call("GET", API + "/me/accounts", fields="access_token,instagram_business_account{id,username}", limit=100, access_token=SECRET)["data"]
    for p in pages:
        ig = p.get("instagram_business_account") or {}
        if ig.get("username") == ACCOUNT:
            d = call("GET", API + "/debug_token", input_token=p["access_token"], access_token=SECRET)["data"]
            if d.get("expires_at"): raise SystemExit("This key ends soon: it was pasted before it was extended. Extend it, then paste it again.")
            open(ENC, "w").write(crypt(json.dumps({"t": p["access_token"], "ig": ig["id"]})))
            print("Page key saved."); return p["access_token"], ig["id"]
    raise SystemExit("The key does not reach @" + ACCOUNT + ". Nothing posted.")

norm = lambda s: " ".join((s or "").split())

def main():
    mode = os.environ.get("MODE") or "post"
    posts = json.load(open(os.path.join(HERE, "posts.json"), encoding="utf-8"))
    now = D.datetime.fromisoformat(os.environ["NOW"]) if os.environ.get("NOW") else D.datetime.now(IST)
    due = (now.date() - D.date(2026, 12, 26)).days - (0 if (now.hour, now.minute) >= (19, 30) else 1)
    if mode == "post" and due < 1: print("Nothing is due yet."); return
    t, ig = token()
    me = call("GET", API + "/" + ig, fields="username", access_token=t)
    if me["username"] != ACCOUNT: raise SystemExit("The key belongs to another account. Nothing posted.")
    if mode == "test": n = 1
    else:
        got = call("GET", API + f"/{ig}/media", fields="caption", limit=50, access_token=t).get("data", [])
        seen = {norm(m.get("caption")) for m in got}
        # look back 7 days, so a missed day is caught up in story order
        todo = [k for k in range(max(1, due - 6), due + 1) if str(k) in posts and norm(posts[str(k)]["caption"]) not in seen]
        if str(due) not in posts: print(f"WARNING: part {due} has not been added yet.")
        if not todo: print(f"Part {due}: nothing left to post."); return
        n = todo[0]
    p = posts[str(n)]
    c = call("POST", API + f"/{ig}/media", media_type="REELS", video_url=p["video"], caption=p["caption"], thumb_offset=p.get("thumb", 0), share_to_feed="true", is_ai_generated="true", access_token=t)["id"]
    for _ in range(40):
        s = call("GET", API + "/" + c, fields="status_code,status", access_token=t)
        if s["status_code"] == "FINISHED": break
        if s["status_code"] in ("ERROR", "EXPIRED"): raise SystemExit(f"Instagram could not read the video: {s.get('status')}")
        time.sleep(WAIT)
    else: raise SystemExit("Instagram took too long. The next run tries again.")
    if mode == "test": print(f"TEST OK: Instagram accepted part {n}. Nothing was published."); return
    call("POST", API + f"/{ig}/media_publish", creation_id=c, access_token=t)
    print(f"Posted part {n}.")

if __name__ == "__main__": main()
