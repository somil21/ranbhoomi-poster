# Ranbhoomi Gatha: Instagram poster
Posts one reel a day at about 7:30 PM India time. `post.py` picks the part, `posts.json` holds captions, the `media` branch holds the videos.
The Instagram key is the repository secret `IG_TOKEN`. On first use it is swapped for the Page's own key, kept encrypted in `key.enc`. After pasting a new key, delete `key.enc`.
To check without posting: Actions > Instagram daily reel > Run workflow > test.

## YouTube
`yt_post.py` uploads coming parts up to 21 days early, set to go public on their own day at 7:30 PM India time. It runs twice a day (`youtube.yml`), at most 5 uploads each time.
It only accepts the Ranbhoomi Gatha channel and looks at the channel first, so no part goes up twice.
The key is the repository secret `YT_KEY`, made with `get_youtube_key.py` on the PC. Until it exists, the run does nothing. To check without uploading: Actions > YouTube uploads > Run workflow > test.
