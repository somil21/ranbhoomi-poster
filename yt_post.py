"""Uploads coming Ranbhoomi Gatha parts to YouTube ahead of time; YouTube itself makes each one public on its day at 7:30 PM India time.
Part N belongs to 26 Dec 2026 + N days. MODE=post (default) uploads what is missing. MODE=test only checks the key and shows the plan."""
import datetime as D, json, os, re, time, urllib.error, urllib.parse, urllib.request
API = os.environ.get("YT_API", "https://www.googleapis.com")
TOKEN_URL = os.environ.get("YT_TOKEN_URL", "https://oauth2.googleapis.com/token")
CHANNEL = "UCuG5vERWy9Lx0mWDs_u2Tpg"          # Ranbhoomi Gatha. Any other channel is refused.
AHEAD, PER_RUN = 21, 5                        # days ahead; the channel takes about 10 uploads in 24 hours, and there are 2 runs a day
IST = D.timezone(D.timedelta(hours=5, minutes=30))
HERE = os.path.dirname(os.path.abspath(__file__))

class Refused(Exception):
    def __init__(s, code, reason, msg): super().__init__(f"YouTube refused ({code} {reason}): {msg}"); s.reason = reason

def send(method, url, data=None, headers=None, timeout=60):
    try:
        r = urllib.request.urlopen(urllib.request.Request(url, data=data, headers=headers or {}, method=method), timeout=timeout)
        return r.headers, r.read()
    except urllib.error.HTTPError as e:                     # never print the request: it holds the key
        try: j = json.loads(e.read())
        except Exception: j = {}
        err = j.get("error")
        if isinstance(err, dict): raise Refused(e.code, (err.get("errors") or [{}])[0].get("reason", ""), re.sub(r"<[^>]+>", "", err.get("message", "")))
        raise Refused(e.code, err or "", j.get("error_description", "no details"))

def access():
    k = json.loads(os.environ["YT_KEY"])
    body = urllib.parse.urlencode(dict(client_id=k["client_id"], client_secret=k["client_secret"], refresh_token=k["refresh_token"], grant_type="refresh_token")).encode()
    try: return json.loads(send("POST", TOKEN_URL, body)[1])["access_token"]
    except Refused as e:
        if e.reason == "invalid_grant": raise SystemExit("The YouTube key no longer works. Make a new one with get_youtube_key.py and paste it again.")
        raise

def get(path, auth, **p):
    return json.loads(send("GET", f"{API}/youtube/v3/{path}?" + urllib.parse.urlencode(p), headers=auth)[1])

norm = lambda s: " ".join((s or "").split()).casefold()

def on_channel(auth):
    """Titles of every video on the channel, scheduled ones included, and the days whose 7:30 PM place is already taken."""
    ch = get("channels", auth, part="id,contentDetails", mine="true").get("items", [])
    if [c["id"] for c in ch] != [CHANNEL]: raise SystemExit("The key belongs to another channel. Nothing uploaded.")
    lst, titles, days, page = ch[0]["contentDetails"]["relatedPlaylists"]["uploads"], set(), set(), None
    while True:
        r = get("playlistItems", auth, part="snippet", playlistId=lst, maxResults=50, **({"pageToken": page} if page else {}))
        titles |= {norm(i["snippet"]["title"]) for i in r.get("items", [])}
        ids = [i["snippet"]["resourceId"]["videoId"] for i in r.get("items", [])]
        for v in get("videos", auth, part="snippet,status", id=",".join(ids), maxResults=50).get("items", []) if ids else []:
            at = v["status"].get("publishAt") or (v["snippet"].get("publishedAt") if v["status"].get("privacyStatus") == "public" else None)
            if at:
                t = D.datetime.fromisoformat(at.replace("Z", "+00:00")).astimezone(IST)
                if t.hour == 19 and t.minute >= 30: days.add(t.date())      # still counts if a title was changed by hand
        page = r.get("nextPageToken")
        if not page: return titles, days

RETRY = float(os.environ.get("RETRY", "4"))     # waits 4, 8, 16... seconds
def fetch(url):
    """The video file. GitHub's file server is sometimes too busy for a moment, so try a few times."""
    for i in range(6):
        try: return urllib.request.urlopen(url, timeout=120).read()
        except OSError as e:
            if isinstance(e, urllib.error.HTTPError) and e.code < 500 and e.code != 429: raise SystemExit(f"The video file is missing online ({e.code}). Nothing uploaded.") from None
            time.sleep(RETRY * 2 ** i)
    raise SystemExit("GitHub was too busy to hand over the video. Nothing uploaded; the next run tries again.")

def upload(auth, p, when):
    video = fetch(p["video"])
    if len(video) < 100000: raise SystemExit("The video file looks broken. Nothing uploaded.")
    meta = {"snippet": {"title": p["yt_title"], "description": p["yt_description"], "categoryId": "27"},
            "status": {"privacyStatus": "private", "publishAt": when.astimezone(D.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "selfDeclaredMadeForKids": False}}
    h, _ = send("POST", f"{API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", json.dumps(meta).encode(),
                {**auth, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(len(video))})
    # sent once only: if this breaks, the next run looks at the channel first, so nothing goes up twice
    return json.loads(send("PUT", h["Location"], video, {**auth, "Content-Type": "video/mp4"}, timeout=600)[1])

def main():
    if not os.environ.get("YT_KEY", "").strip(): print("YouTube is not switched on yet: the YT_KEY secret is missing."); return
    now = D.datetime.fromisoformat(os.environ["NOW"]) if os.environ.get("NOW") else D.datetime.now(IST)
    posts = json.load(open(os.path.join(HERE, "posts.json"), encoding="utf-8"))
    auth = {"Authorization": "Bearer " + access()}
    have, filled = on_channel(auth)
    day = lambda n: D.datetime(2026, 12, 26, 19, 30, tzinfo=IST) + D.timedelta(days=n)
    todo, late = [], []
    for n in sorted(map(int, posts)):
        p = posts[str(n)]
        if not p.get("yt_title") or norm(p["yt_title"]) in have or day(n).date() in filled: continue
        if day(n) < now + D.timedelta(minutes=30):
            if day(n) > now - D.timedelta(days=2): late.append(n)
        elif day(n) < now + D.timedelta(days=AHEAD): todo.append(n)
    print(len(have), "videos on the channel. Missing and coming up:", todo or "none")
    if (os.environ.get("MODE") or "post") == "test": print("TEST OK: right channel, nothing uploaded."); return
    left = todo[:]
    for n in todo[:PER_RUN]:
        try: r = upload(auth, posts[str(n)], day(n))
        except Refused as e:
            if e.reason in ("uploadLimitExceeded", "quotaExceeded", "rateLimitExceeded"): print("Daily upload limit reached. The next run goes on from here."); break
            raise SystemExit(str(e))
        s = r.get("status", {})
        if s.get("privacyStatus") != "private" or not s.get("publishAt"): raise SystemExit(f"Part {n} went up but its date was not accepted. Please check it in YouTube Studio.")
        print(f"Part {n} scheduled for {day(n):%d %b %Y, %I:%M %p}."); left.remove(n)
    soon = [n for n in left if day(n) < now + D.timedelta(days=2)]
    if late or soon: raise SystemExit(f"Needs a look. Date already passed: {late or 'none'}. Due within 2 days and not uploaded: {soon or 'none'}.")

if __name__ == "__main__":
    try: main()
    except Refused as e: raise SystemExit(str(e))
