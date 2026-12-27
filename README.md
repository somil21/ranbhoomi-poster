# Ranbhoomi Gatha: Instagram poster
Posts one reel a day at about 7:30 PM India time. `post.py` picks the part, `posts.json` holds captions, the `media` branch holds the videos.
The Instagram key is the repository secret `IG_TOKEN`. On first use it is swapped for the Page's own key, kept encrypted in `key.enc`. After pasting a new key, delete `key.enc`.
To check without posting: Actions > Instagram daily reel > Run workflow > test.

## YouTube
`yt_post.py` uploads coming parts up to 21 days early, set to go public on their own day at 7:30 PM India time. It runs twice a day (`youtube.yml`), at most 5 uploads each time.
It only accepts the Ranbhoomi Gatha channel and looks at the channel first, so no part goes up twice.
The key is the repository secret `YT_KEY`, made with `get_youtube_key.py` on the PC. Until it exists, the run does nothing. To check without uploading: Actions > YouTube uploads > Run workflow > test.

## Facebook
`fb_post.py` schedules coming parts on the Ranbhoomi Gatha Page up to 28 days early (Facebook's limit is 29), for 7:30 PM India time. It runs twice a day (`facebook.yml`), at most 3 uploads each time. It starts at part 30: parts 1-29 were scheduled by hand.
It only accepts that one Page. `fb_done.json` lists what it uploaded, and it also reads the Page first, so no part goes up twice. `"check"` in that file means Facebook gave no clear answer: look in Business Suite.
The key is the repository secret `FB_KEY` (permissions `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `business_management`; made in Meta's Graph API Explorer, extended in the Access Token Debugger before pasting). On first use it is swapped for the Page's own key, kept encrypted in `fb_key.enc`. After pasting a new key, delete `fb_key.enc`. Until the secret exists, the run does nothing.
The Meta app must be published, or only its owner can see the posts. Every push to `main` runs a check; a commit message with `[upload]` uploads for real. The result is shown on the run's page. By hand: Actions > Facebook uploads > Run workflow.
Each run prints when Facebook may ask for a new key (first: 28 March 2027). In the last 5 days before that, the run fails on purpose, so GitHub sends an email.

## Making episodes
A cloud Claude task writes the next parts by `studio/STEPS.md` and pushes them to a `claude/` branch. The workflow "Make episodes" (`studio.yml`) then draws picture sheets, and after the writer's approval (`studio/ready.json`) builds the videos on Windows, checks them (`ci_check.py`), puts them on the `media` branch and adds their texts to `posts.json` (`publish.py`). `guard.py` lets such a branch change only episode files, never finished episodes, uploaders or workflows.
`stock.py` runs daily and fails, so that GitHub sends an email, when fewer than 21 days are ready. `update.sh` and `push_media.sh` are the old way from the PC and are switched off.
