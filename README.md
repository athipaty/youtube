# Thai Shorts Maker

Write a Thai script, and the app narrates it, animates it, adds captions and exports a vertical 1080 x 1920 video.
All animations are drawn by code in `src/scenes.js`. Videos are encoded in the browser (use Chrome or Edge on a computer).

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

"Scheduled on YouTube" reads the newest 50 videos of the signed-in channel (scope `youtube.readonly`), so the list and the suggested publish time follow changes made in YouTube Studio.

Choosing a playlist asks for the wider `youtube` scope, because Google has no smaller one for playlists. The code only ever adds a video to a playlist.

### Facebook Page

`src/facebook.js` posts a finished video to a Facebook Page. It stays hidden until `VITE_FACEBOOK_APP_ID` or the default in that file holds a Meta app ID (public, not the app secret). The app needs `pages_show_list`, `pages_read_engagement` and `pages_manage_posts`, the site address under the JavaScript SDK's allowed domains, and Live mode: posts made in Development mode are visible only to people with a role on the app. `privacy.html` is the policy page Meta asks for.
