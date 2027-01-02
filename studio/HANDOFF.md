# Handoff: how to carry on with this work

Written 30 December 2026. Update it whenever something here stops being true.

## What the owner wants

- Finished, narrated Thai videos made in the chat. The owner asks for a story, the video appears in the app (https://youtube-tan-sigma.vercel.app), and one press there uploads and schedules it.
- Shorts (1080x1920) go to YouTube and a Facebook Page. Excel lessons (1920x1080) go to YouTube only. No TikTok.
- Long-term YouTube income, with tools that cost almost nothing. Everything automatic.
- Answer in the language of the owner's last message (Thai or English).

### Rules from the owner's feedback (check every step against them)

- Natural Thai speech: right tones, ครับ/ค่ะ used correctly, pauses only where a Thai speaker breathes. Avoid the spoken words โทร and รีบโทร.
- Short and quick, full of content, no filler and no "next episode". One question at the start, then each scene pulls to the next.
- New characters in every story. Covers must not look alike (colours used lately are listed below).
- When a sentence is reported, change only that sentence. The other recordings are kept, so they stay the same.
- Captions never split a word, a name or a number.
- The owner likes: 3D toy look, real satellite maps, true facts, legends called legends. Say plainly in the film what is not known.
- Excel lessons: show the clicks and the fix, 2 to 5 minutes, no chatter.
- App screens stay compact.
- No court cases, politics, royal family, or names of living private people.

## Where everything is

| What | Where |
|---|---|
| The app | `master` (Vercel puts every push online in about 2 minutes). `claude/start-from-scratch` is kept the same. |
| Finished videos | branch `videos`: `list.json` (newest first), one `.mp4` and one `.jpg` each. A push there is enough; the app reads it directly. |
| Film code and stories | `ride/<name>.js` and `ride/<name>-story.cjs`, maps in `ride/phayao/` |
| Sounds of each scene | `src/sound.js` |
| Film workshop (scripts) | `studio/` |
| Every chosen voice recording, all older scripts | branch `studio-archive` |

## Set up a new account or machine

1. In the new Claude account connect GitHub and give it this repository with push access (or add the new GitHub user as a collaborator).
2. In the cloud environment's settings:
   - **Network secret** for `texttospeech.googleapis.com`: a Google Cloud key with Text-to-Speech turned on, header `x-goog-api-key`. The scripts send no key themselves. Never paste a key in the chat.
   - **Allowed hosts**: `huggingface.co`, `us.aws.cdn.hf.co` (speech recogniser), `youtube-tan-sigma.vercel.app`, `commons.wikimedia.org`, `upload.wikimedia.org`. Package registries on. The satellite pictures and heights come from Amazon (`sentinel-cogs.s3.us-west-2.amazonaws.com`, `s3.amazonaws.com`), which worked without being listed in one environment and had to be listed in another.
   - When saving the network secret, check that the environment named in the form is the one the session uses, and that the header is `x-goog-api-key` with nothing in front of the key (the form starts with `Authorization` and `Bearer`). Check with one short line of speech: 403 means no key arrived.
3. The repository should be at `/home/user/youtube`. Then:

```bash
bash /home/user/youtube/studio/setup.sh /home/user/studio
```

The app's own settings (Google sign-in, Facebook Page) belong to the app and the owner's browser, not to the Claude account, so nothing changes there. Marks such as "posted on Facebook" live only in the owner's browser.

## Make a new map film

Below, `S=/home/user/studio`, 76 (the cook in the sunken tugboat, `airpocket`) is the newest film; its `part76.js`, `tail76.js` and `asm76.py` are the template for a story, those of 75 (how an escalator works, `escalator`) for a machine; the steps below use 68 as the example number. `asm72.py` takes the common lines from `ride/bulb.js`, so it works on a fresh machine (`asm71.py` needs a file that is not in the repository). Work in `$S`. Look at `story69.cjs`, `part69.js` and `gen69.py` (it writes `tail69.js`) first: they are the best templates.

1. **Research.** At least two sources for each fact; prefer papers and government pages. Keep the links for the owner.
2. **Story** `story68.cjs`: about 25 lines in 8 or 9 scenes, scene keys with a new two-letter prefix (used lately: `na`, `tk`, `nn`). A space is a breath, `//` ends a sentence, `|` joins or splits a caption without changing the sound. A breath right after ๆ is lost, so put ๆ at the end. Voice `th-TH-Chirp3-HD-Alnilam`, rate 1.1.
3. Copy the small scripts (`list`, `caps`, `miss`, `makestory`, `asm`, `mk`, `shots`, `addsnd`, `addlist`, `fin`, `ride/film`, `ride/cover`) from 67 to 68 and change the numbers, the film's js name, the frames folder, `cover67`, the thumbnail and video names, the product, and the last-title condition in `N1` (`s === 7 && i === 2`). Do not replace "67" blindly inside folder names.
4. `cp story68.cjs ride/; node caps68.mjs` shows how captions split. `node list68.mjs > list68.json` lists the lines.
5. **Voice**: `python3 take2.py 68 6 > t68.txt`, in the background (up to 40 seconds a line). It keeps the best take of each line. One recorder at a time. `python3 miss68.py` prints lines without a recording. Add words after the number to record only lines with those words.
   - Then `HF_HUB_OFFLINE=1 asr/bin/python gaps76.py 0 2` (and `1 2` beside it) prints each line as spoken, with the length of every silence at its place. Every silence over 0.2 s must stand between two parts of the sentence, none after a short opening. An offset of one syllable is the recogniser's.
   - Marked `???` with a low number and the right words is fine. Numbers written as digits score badly for no reason. Homophones (ภูเขา/ผู้เขา, ทัพ/ทับ, พราน/พราณ) are fine.
   - A line really heard wrong twice gets new words, not more takes. Check for a wrong word that would embarrass (ปีนเสา was heard as ปีนสาว).
6. **Sets** `part68.js` (models) and `tail68.js` (people, shots, sky, scene(), titles, labels). `python3 asm68.py && bash mk68.sh` checks and installs them in `w44/ride/`.
7. **Look**: start the film server, wait 3 seconds after each change, then `bash shots68.sh est 0.6` (guessed times) or `voice 0.6` (real times) makes `v0.jpg`, `v1.jpg`, `v2.jpg` with one picture of every shot.

```bash
cd /home/user/studio/w44 && setsid nohup npx vite --port 5198 --strictPort > ../dev.log 2>&1 &
```

8. **Sounds**: `cp /home/user/youtube/src/sound.js snd68.js; python3 addsnd68.py snd68.js`, then copy it to `w44/src/sound.js`.
9. **Cover**: `cd ride; NODE_PATH=$(npm root -g) node cover68.cjs` makes a tall and a wide one.
10. **Render**: `bash fin68.sh > fin68.txt` in the background, 5 to 10 minutes. It deletes the frames of the previous film, records the sound, renders with three browsers, joins them, and writes what the recogniser hears. Loudness should be about -14.4. Look at the sheet `e68.jpg`.

A new map: copy `map/nanoi.py` (downloads the days) and `map/nanoi2.py` (clean picture from many days). They need `python3 -m venv map/v` with `rasterio scipy numpy pillow`. Output goes to `w44/ride/phayao/<name>.{jpg,bin,json}`; copy it to the repository too. Existing: `nan` (city, Pua, Bo Kluea), `nanoi` (south of Nan), `lampang`, `maemoh`, `khong`, `inthanon`, `dao`, `basin`, `city` and the Phayao ones.

## Publish

1. Copy `w44/ride/<name>.js`, the story, new map files and the sound file to the repository.
2. Test, one build after the other:

```bash
cd /home/user/youtube; S=/home/user/studio; export VITE_VIDEO_STORE=http://localhost:5301/store/ VITE_GOOGLE_CLIENT_ID=test VITE_ANALYTICS_API=http://localhost:5301/reports VITE_YOUTUBE_API=http://localhost:5301; npx vite build --outDir $S/ptest2 --emptyOutDir; VITE_FACEBOOK_APP_ID= npx vite build --outDir $S/ptest --emptyOutDir; export NODE_PATH=$(npm root -g); cd $S; bash all2.sh
```

   22 lines, every one with the same number on both sides of the slash.
   The app shows the newest 6 finished videos and a Show all button; `alltest.cjs` checks it (serve `ptest` on port 5199 first).
3. Copy the `.mp4` and the tall cover (`.jpg`) into `vb/`, run `python3 addlist68.py 1:26` (length), commit and push `vb` with `git push origin HEAD:videos`.
4. Commit the repository and `git push origin HEAD:claude/start-from-scratch HEAD:master`.
5. Check: `gh api repos/athipaty/youtube/commits/<sha>/status --jq .state` says `success`, and the md5 of `https://raw.githubusercontent.com/athipaty/youtube/videos/<file>` matches the local file.
6. Send the owner the video and both covers, the sources, and an honest list of lines to listen to. The recogniser cannot judge everything, and Claude cannot hear.
7. After a film: add what was learned to `LESSONS.md`, its story and scripts to `studio/`, and its new recordings to `studio-archive`.

Titles and descriptions must not contain `<` or `>`. Legends and drawn routes are named as such in the description, with credits for Copernicus and Terrain Tiles.

## Excel lessons

The newest is SUMIF/COUNTIF; its scripts are in `studio/excel/` (film 62: `sumif_body.js` + `mk62.py` build `sumif.js` from `print.js`). In `list.json` a wide lesson has `wide: true`. They are planned for 6:30 Thai time, once a day. Shorts go at 7:00, 13:00 and 19:00. The formulas are put in the description.

Done: IF with several conditions (an early one and a full one), print to one page, VLOOKUP across sheets and #N/A, dates that swap day and month, numbers that will not add and lost zeros, frozen header, dropdown, SUMIF and COUNTIF.

## Made lately, newest first

| id | Story | Cover colours |
|---|---|---|
| airpocket | The cook alive in a sunken tugboat for about 60 hours, Nigeria 2013 (2:27) | red hull, cream room half full of water, turquoise, white and yellow words, red box |
| escalator | How an escalator works, built from nothing in ten parts (2:12) | white, navy and orange-red words, the parts hanging apart |
| babyelephant | The elephant calf in a drain pit and its mother, Nakhon Nayok 2022 (1:59) | yellow sky, brown earth cut open, blue and red words |
| gimli | The passenger plane that ran out of fuel, Canada 1983 (2:28) | orange and yellow sky, fuel gauge, white and red words |
| apollo13 | Apollo 13: three men get home after the ship explodes | purple sky, white panel, red words |
| chilemine | The 33 miners of Chile, 2010 (2:58) | black, crimson, lamp light |
| lightbulb | How the light bulb came to be, and why it has no wire now | hot pink, yellow |
| phayao5 | Kwan Phayao: 5% water, then a flood | two satellite pictures, blue over brown, yellow and red |
| mrtriver | The train tunnel under the Chao Phraya (2:26) | bright blue river, lime, pink |
| tigerpit | The tiger pit and earth pillars of Na Noi, Nan (1:26) | navy, orange tiger |
| blacktusk | The black tusk of Nan (1:45) | gold, blue garuda |
| nansalt | Nan and its salt (2:28) | emerald green |
| khuntan | Khun Tan tunnel, Lampang | purple and orange |
| maemoh | Mae Moh, Lampang | teal and yellow |

Every product used so far is in `list.json` (`product.id`); choose a new one each time.

## Waiting for the owner

- Listen to: airpocket about 0:15 (เรือลากจูง), 0:18 (พลิกคว่ำ) and 1:58 (ห้องเหล็ก), escalator about 0:38 (วิ่งวน), 0:59 (ราง), 1:03 (คอยค้ำ), 1:09 (ก้าวออก) and 2:02 (หยุดได้ทันที), babyelephant about 0:26 (ยิงยา), 1:04 (หน้าอก, กู้ชีพ) and 1:48 (เข้าป่า), gimli about 0:18 (ปั๊มเสีย), 0:50 (ปอนด์), 0:53 (ครึ่งเดียว) and 1:39 (ท่านี้), apollo13 about 1:35 (เทปกาว), phayao5 about 0:05, 0:50 and 2:01, mrtriver about 0:15 and 0:36 (ทรุด), chilemine about 1:50 (หัวสว่านแตก), tigerpit 1:01 to 1:05 (กรมศิลปากร, หนึ่งหมื่น), blacktusk about 0:50 (น่านยกทัพ), nansalt 0:51 to 1:12 (the word น่าน), maemoh (ถ่านหิน).
- Facebook App secret: it was once pasted in a chat, so it should be reset in Meta's settings if that is not done. The app does not use it.
- YouTube ads for uploads: the API cannot turn them on. Set them in YouTube Studio, Settings, Upload defaults.
- The print lesson's cover: press "Add the cover" in the app if it is still missing.
- The stroke video had almost no views: check that it is public.
- Offered, not answered: show income in Results (needs one more Google permission).
- Try the Excel steps in a real Excel.

## Ideas for next time

- Nan: the stone-tool workshop of Phu Sang (sources differ on its age, about 700 to over 3,000 or 4,000 years). The start of a source list: archaeology.sac.or.th/archaeology/105.
- More Excel topics, chosen by what people search for most.

## Things that went wrong before

- Two builds at the same time spoil each other. Two recorders at the same time too.
- Long commands: run them in the background and tell the owner in a sentence what is happening.
- `git worktree` keeps the `videos` branch in `vb`; do not switch the main folder to it.
- Scripts inside `old/` still contain the folder name of the first machine (`/tmp/claude-0/s/.../scratchpad`): replace it before running one.
- Thai news and government pages often refuse to be fetched. Search results usually give enough; say so when a page was not read in full.
