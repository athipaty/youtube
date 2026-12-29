# Thai Shorts Maker

Write a Thai script, and the app narrates it, animates it, adds captions and exports a vertical 1080 x 1920 video.
All animations are drawn by code in `src/scenes.js`. Videos are encoded in the browser (use Chrome or Edge on a computer).

The 3D films (one unbroken shot that follows a thing on its way) are made in `ride/`, outside the app: `body.py` models the see-through body, `ride.js` draws it with three.js, `rice.js` directs the film to the narration (`sea.js` with `sea.py` is the deep-sea film, `sky.js` is the drive to space, `earth.js` is the fall through the Earth, `phone.js` is eighty years of mobile phones, `phayao.js` is the map film of Phayao lake on real satellite pictures, prepared by `maps/`, `spring.js` is the fourth (the warm waterfall of Phu Sang, a piece of the map lifted out to show the ground below, with a brook and its big-headed turtle, a hot spring and two hillsides in the rain on the hills near by), `mist.js` is the sea of mist below Phu Chi Fa in Chiang Rai (sixteen thin layers of mist that end where the real ground is, cold air that runs down the real slopes, and a satellite picture of the real mist over the Mekong, prepared by `maps/fa.py`), `buek.js` is the giant catfish of the Mekong at Chiang Khong (a fish of the true size made from curves, seen under water, on the sand bank beside people, and swimming along the real river from Cambodia to Chiang Rai, prepared by `maps/khong.py` and `maps/route.py`), `city.js` is why the middle of Chiang Mai is a square (a model of the old town where the water arrives bit by bit, with sets cut through the moat and through the buried town; map from `maps/city.py`), `peak.js` is Doi Inthanon from the ice on the grass to the water of the Chao Phraya (true heights lifted by a factor, a crust that is pulled apart, a sea of cloud at a chosen height; map and the way of the water from `maps/inthanon.py`), `excel.js` is a wide lesson (1920×1080) where the conditions of an IF formula are doors with guards, `bowl.js` tells how a Chinese rice bowl became the rooster bowl of Lampang (white clay, railway, dragon kiln; the bowl is painted stroke by stroke), `dao.js` tells how the floor of an old sea became Doi Chiang Dao (map from `maps/dao.py`), `dust.js` shows why smoke stays in Chiang Mai (the basin map from `maps/basin.py`, and three true Sentinel-2 pictures of clear and smoky days, toned alike: `phayao/cm*.jpg`), `newyear.js` follows midnight round a satellite globe (`globe/`: NASA Blue Marble and Black Marble, borders from Natural Earth) with one set for each country and a clock that shows the time in Thailand, `cave.js` is the fifth and the first of Chiang Rai (Tham Luang, a hill cut open with its flooded cave), `sunk.js` is the sixth (Wiang Nong Lom, the town said to have sunk in one night, with five small models that take turns on the map), `dino.js` is the third (Chiang Muan, with a long-necked dinosaur made from one curve, a block of ground that is buried, pushed up and washed away, and a forest pond that turns to coal), `kingdom.js` is the second one (the old town of Phayao and its great Buddha as two models that take turns on the map), built on `map.js` (the reusable map: camera, borders, arrows, names, photo cards), `kit.js` holds the shared tools), and `film.cjs` renders it frame by frame from the dev server. `phayao.js` also cuts Phayao lake in half as a raised model over the map (`cut.set`), with the ground pieces taken from `sunk.js`.
The video maker shows only when the app runs on a computer (`npm run dev`). The live app shows finished videos, the schedule and results.

## Run it on your computer

1. Create a Google Cloud API key with the Text-to-Speech API enabled.
2. Put it in a file named `.env.local`: `GOOGLE_TTS_API_KEY=your-key`
3. Run `npm install`, then `npm run dev`.

## Put it on Vercel

Set two environment variables in the Vercel project, then deploy:

- `GOOGLE_TTS_API_KEY`: the Google key. It stays on the server.
- `APP_PASSWORD`: a password you choose. The app asks for it, so strangers cannot use your key.

## Write natural narration

- `//` ends a sentence with a short pause.
- `{ชาย: สวัสดีครับ}` reads a line in a character's voice. The characters are listed in `src/script.js`.
- Numbers are read as Thai words, and hotlines (โทร 1441) one digit at a time.

## Add an animation

Add a `draw(ctx, t, p)` function in `src/scenes.js` and list it in `SCENES` with the Thai words that should select it.

## Upload to YouTube

Finished videos are stored on the `videos` branch (`list.json`, one `.mp4` and one `.jpg` each) and shown at the top of the app.
Pushing to that branch adds a video without a new version of the app.

The button needs a Google OAuth client ID (type: Web application) with the app's address as an authorised JavaScript origin,
and the YouTube Data API v3 turned on. It is set in `src/youtube.js` (`VITE_GOOGLE_CLIENT_ID` overrides it). There is no client secret.
Videos arrive as private and "not made for kids". With a publish time, YouTube makes them public by itself.
The suggested publish time is the nearest free one of 7:00, 13:00 and 19:00 (`HOURS` in `src/Schedule.jsx`), on a day with fewer than three videos. Wide lessons (`wide: true` in `list.json`) have their own tab and calendar, with one time a day: 6:30 in Thailand. They go to YouTube only, so nothing about Facebook shows for them.

Each video shows how much of its work is done: posted on YouTube and Facebook and affiliate link added on both.

**Schedule** shows 2 days back (they open and close with a button) and 14 ahead, one day to a column from left to right (swipe sideways), with the three posting hours from top to bottom. Each video is there once, on its YouTube day; tapping its cover opens its YouTube and Facebook steps under the calendar. The YouTube part reads the newest 50 videos of the signed-in channel (scope `youtube.readonly`), so it and the suggested publish time follow changes made in YouTube Studio. A video deleted there is forgotten at the next refresh, and the page then offers to remove Facebook plans that have no scheduled YouTube video. Facebook is noted by hand, with a schedule date and an upload date (`src/Schedule.jsx`), as is whether a video has its affiliate link in each place (the button beside each post), and kept in this browser only.

Choosing a playlist asks for the wider `youtube` scope, because Google has no smaller one for playlists. The code only ever adds a video to a playlist.

**Facebook**: with a Page connected (`src/facebook.js`), an upload is also scheduled there, with the affiliate link in its text. If Facebook refuses the text with a link, the video is sent once more without it.

**Post it yourself** under each finished video copies the title and description and downloads the video and thumbnail, for Facebook or anywhere else.

**Results** shows how the public videos are doing. It needs the YouTube Analytics API turned on in the Google Cloud project and asks for the view-only `yt-analytics.readonly` scope. YouTube's detailed numbers are 2 to 3 days behind.
