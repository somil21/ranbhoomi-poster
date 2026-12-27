"""Warns early when finished episodes run low. Fails (so GitHub sends an email) when fewer than 21 days are ready, or a day in between is missing."""
import datetime as D, json, os, sys
IST = D.timezone(D.timedelta(hours=5, minutes=30))
today = D.date.fromisoformat(os.environ["TODAY"]) if os.environ.get("TODAY") else D.datetime.now(IST).date()
have = {int(k) for k in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "posts.json"), encoding="utf-8"))}
now, last = (today - D.date(2026, 12, 26)).days, max(have)
gaps = [n for n in range(max(now, 1), last) if n not in have]; left = last - now
print(f"Finished up to part {last} ({D.date(2026, 12, 26) + D.timedelta(days=last):%d %b %Y}): {left} days ahead. Missing in between: {gaps or 'none'}.")
if last < 398 and (left < 21 or gaps): sys.exit("Too few episodes are ready. Open claude.ai/code/routines and look at the last run of 'Ranbhoomi Gatha: write new episodes'.")
