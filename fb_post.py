"""Schedules coming Ranbhoomi Gatha reels on the Facebook Page, up to 28 days early. Part N goes public on 26 Dec 2026 + N days, 7:30 PM India time.
MODE=post (default) uploads what is missing. MODE=test only checks the key and the Page; it uploads nothing."""
import datetime as D, json, os, subprocess, time, urllib.error, urllib.parse, urllib.request
API = os.environ.get("FB_API", "https://graph.facebook.com/v27.0")
RUPLOAD = os.environ.get("FB_RUPLOAD", "https://rupload.facebook.com/")
WAIT = float(os.environ.get("FB_WAIT", "6"))
RETRY = float(os.environ.get("RETRY", "4"))     # waits 4, 8, 16... seconds
PAGE = "1549226734934703"      # Ranbhoomi Gatha. No other Page is ever used.
FIRST = 30                     # parts 1-29 were scheduled by hand in Business Suite on 26 Dec 2026
AHEAD = D.timedelta(days=28, hours=20)   # Facebook takes dates up to 29 days ahead
PER_RUN = 3
IST = D.timezone(D.timedelta(hours=5, minutes=30))
HERE = os.path.dirname(os.path.abspath(__file__))
ENC, DONE = os.path.join(HERE, "fb_key.enc"), os.path.join(HERE, "fb_done.json")
SECRET = os.environ.get("FB_KEY", "").strip()
norm = lambda s: " ".join((s or "").split()).casefold()
day = lambda n: D.datetime(2026, 12, 26, 19, 30, tzinfo=IST) + D.timedelta(days=n)

class Refused(Exception):
    def __init__(self, status, err): super().__init__(f"Facebook refused ({status}): {err.get('message', 'no details')}"); self.status, self.code = status, err.get("code")

def send(req, timeout=60):
    try: return json.load(urllib.request.urlopen(req, timeout=timeout))
    except urllib.error.HTTPError as e:
        try: err = json.load(e).get("error", {})
        except Exception: err = {}
        raise Refused(e.code, err if isinstance(err, dict) else {}) from None       # never print the url: it holds the key

def call(method, path, **p):
    body = urllib.parse.urlencode(p)
    return send(urllib.request.Request(API + path + ("?" + body if method == "GET" else ""), data=body.encode() if method == "POST" else None, method=method))

def crypt(data, decrypt=False):
    # The Page key is kept in the repository only in encrypted form; the pasted secret is the password.
    cmd = ["openssl", "enc", "-aes-256-cbc", "-pbkdf2", "-iter", "200000", "-a", "-A", "-pass", "env:FB_KEY"] + (["-d"] if decrypt else ["-salt"])
    return subprocess.run(cmd, input=data.encode(), capture_output=True, check=True).stdout.decode()

def token():
    """The pasted key is swapped once for the Page's own key, which has no fixed end date."""
    t = None
    if os.path.exists(ENC):
        try: t = crypt(open(ENC).read(), True)
        except Exception: print("Saved key does not match the pasted one: using the pasted one.")
    fresh = t is None
    if fresh:
        t = next((p["access_token"] for p in call("GET", "/me/accounts", fields="id,access_token", limit=100, access_token=SECRET)["data"] if p["id"] == PAGE), None)
        if not t: raise SystemExit("The key does not reach the Ranbhoomi Gatha Page. Nothing uploaded.")
    if call("GET", "/me", fields="id", access_token=t)["id"] != PAGE: raise SystemExit("The key belongs to another Page. Nothing uploaded.")
    d = call("GET", "/debug_token", input_token=t, access_token=t)["data"]
    if "pages_manage_posts" not in d.get("scopes", []): raise SystemExit("The key may not post on the Page: pages_manage_posts was not ticked. Nothing uploaded.")
    if d.get("expires_at"): raise SystemExit("This key ends soon: it was pasted before it was extended. Extend it, then paste it again.")
    if fresh: open(ENC, "w").write(crypt(t)); print("Page key saved.")
    return t, d.get("data_access_expires_at") or 0

def when(v):
    if v in (None, "", 0): return None
    if str(v).isdigit(): return D.datetime.fromtimestamp(int(v), IST)
    return D.datetime.strptime(v, "%Y-%m-%dT%H:%M:%S%z").astimezone(IST)

def on_page(t):
    """Texts already on the Page or scheduled there, and the days whose 7:30 PM place is taken."""
    texts, days = set(), set()
    for edge, text in (("scheduled_posts", "message"), ("video_reels", "description")):
        after = None
        for _ in range(10):
            r = call("GET", f"/{PAGE}/{edge}", fields=f"{text},scheduled_publish_time", limit=50, access_token=t, **({"after": after} if after else {}))
            for i in r.get("data", []):
                if i.get(text): texts.add(norm(i[text]))
                at = when(i.get("scheduled_publish_time"))
                if at and at.hour == 19 and at.minute >= 25: days.add(at.date())
            after = r.get("paging", {}).get("cursors", {}).get("after") if r.get("paging", {}).get("next") else None
            if not after: break
    return texts, days

def fetch(url):
    """The video file. GitHub's file server is sometimes too busy for a moment, so try a few times."""
    for i in range(6):
        try: return urllib.request.urlopen(url, timeout=120).read()
        except OSError as e:
            if isinstance(e, urllib.error.HTTPError) and e.code < 500 and e.code != 429: raise SystemExit(f"The video file is missing online ({e.code}). Nothing uploaded.") from None
            time.sleep(RETRY * 2 ** i)
    raise SystemExit("GitHub was too busy to hand over the video. Nothing uploaded; the next run tries again.")

def upload(t, n, p, done):
    def note(v): done[str(n)] = v; json.dump(done, open(DONE, "w"), indent=1)
    video = fetch(p["video"])
    if len(video) < 100000: raise SystemExit("The video file looks broken. Nothing uploaded.")
    s = call("POST", f"/{PAGE}/video_reels", upload_phase="start", access_token=t)
    if not s["upload_url"].startswith(RUPLOAD): raise SystemExit("Unexpected upload address. Nothing uploaded.")
    r = send(urllib.request.Request(s["upload_url"], data=video, method="POST", headers={"Authorization": "OAuth " + t, "offset": "0", "file_size": str(len(video)), "Content-Type": "application/octet-stream"}), 600)
    if not r.get("success"): raise SystemExit(f"Part {n}: the video did not arrive. The next run tries again.")
    try:
        r = call("POST", f"/{PAGE}/video_reels", upload_phase="finish", video_id=s["video_id"], video_state="SCHEDULED", scheduled_publish_time=int(day(n).timestamp()),
                 description=p["fb_text"], is_ai_generated="true", access_token=t)
        if not r.get("success"): raise Refused(200, {"message": "no success"})
    except Exception as e:
        if isinstance(e, Refused) and 400 <= e.status < 500: raise     # a clear no: nothing was scheduled
        note("check"); raise SystemExit(f"Part {n}: no clear answer from Facebook. Please look in Business Suite; it will not be uploaded again by itself.")
    note(s["video_id"])
    for _ in range(20):
        st = call("GET", "/" + s["video_id"], fields="status", access_token=t).get("status", {})
        if st.get("video_status") in ("error", "expired", "upload_failed") or any("error" in (st.get(k) or {}) for k in ("uploading_phase", "processing_phase", "publishing_phase")):
            raise SystemExit(f"Part {n}: Facebook could not use the video. Please look in Business Suite.")
        if (st.get("processing_phase") or {}).get("status") == "complete": break
        time.sleep(WAIT)

def main():
    if not SECRET: print("Facebook is not switched on yet: the FB_KEY secret is missing."); return
    now = D.datetime.fromisoformat(os.environ["NOW"]) if os.environ.get("NOW") else D.datetime.now(IST)
    posts = json.load(open(os.path.join(HERE, "posts.json"), encoding="utf-8"))
    done = json.load(open(DONE)) if os.path.exists(DONE) else {}
    t, until = token()
    texts, days = on_page(t)
    todo, late = [], []
    for n in sorted(map(int, posts)):
        p = posts[str(n)]
        if n < FIRST or str(n) in done or not p.get("fb_text") or norm(p["fb_text"]) in texts or day(n).date() in days: continue
        if day(n) < now + D.timedelta(minutes=30):
            if day(n) > now - D.timedelta(days=2): late.append(n)
        elif day(n) < now + AHEAD: todo.append(n)
    print(len(texts), "posts seen on the Page,", len(days), "coming days filled. Missing and coming up:", todo or "none")
    if until: print(f"Facebook may ask for a new key after {D.datetime.fromtimestamp(until, IST):%d %b %Y}.")
    if (os.environ.get("MODE") or "post") == "test": print("TEST OK: right Page, posting allowed, nothing uploaded."); return
    left = todo[:]
    for n in todo[:PER_RUN]:
        try: upload(t, n, posts[str(n)], done)
        except Refused as e:
            if e.code in (4, 32, 613, 80001): print("Facebook's limit is reached. The next run goes on from here."); break
            raise SystemExit(f"Part {n}: {e}")
        print(f"Part {n} scheduled for {day(n):%d %b %Y, %I:%M %p}."); left.remove(n)
    soon = [n for n in left if day(n) < now + D.timedelta(days=2)]
    if late or soon: raise SystemExit(f"Needs a look. Date already passed: {late or 'none'}. Due within 2 days and not uploaded: {soon or 'none'}.")
    if until and until < now.timestamp() + 5 * 86400: raise SystemExit("The Facebook key needs renewing within 5 days. See README.md.")

if __name__ == "__main__":
    try: main()
    except Refused as e: raise SystemExit(str(e))
