#!/bin/bash
# Rebuilds the film workshop on a new machine: bash studio/setup.sh [folder]   (default /home/user/studio)
# Safe to run again. The app's code must be at /home/user/youtube (the scripts name that folder).
set -e
export HF_HUB_DISABLE_XET=1   # the other way of downloading needs one more host
R=$(cd "$(dirname "$0")/.." && pwd); S=${1:-/home/user/studio}
[ "$R" = /home/user/youtube ] || echo "note: the repo is at $R; the scripts expect /home/user/youtube, so make a link there"
mkdir -p "$S/voice" "$S/ride" "$S/map" "$S/videos"
cp "$R"/studio/*.* "$S/"; rm -f "$S/setup.sh"; cp "$R"/studio/ride/* "$S/ride/"; cp "$R"/studio/map/* "$S/map/"; cp "$R"/studio/excel/*.* "$S/"; cp "$R"/studio/excel/ride/* "$S/ride/"; cp "$R"/studio/tests/*.cjs "$S/"; cp "$R/studio/tests/videos-list.json" "$S/videos/list.json"
grep -rlI "@STUDIO@" "$S" --include=*.py --include=*.sh --include=*.cjs --include=*.mjs --include=*.js --exclude-dir=w44 --exclude-dir=vb --exclude-dir=asr | xargs -r sed -i "s#@STUDIO@#$S#g"
cp "$S"/story6[0-9].cjs "$S/ride/"
[ -d "$R/node_modules" ] || (cd "$R" && npm install)
# a copy of the app that only makes films (its server is on port 5198)
mkdir -p "$S/w44"; for d in api src ride public; do rm -rf "$S/w44/$d"; cp -r "$R/$d" "$S/w44/"; done; cp "$R/index.html" "$R/package.json" "$R/vite.config.js" "$S/w44/"; ln -sfn "$R/node_modules" "$S/w44/node_modules"
# finished videos (branch "videos") as a second working folder, about 2 GB with its history; only the newest state is fetched
if [ ! -d "$S/vb" ]; then git -C "$R" fetch -q --depth 1 origin videos; git -C "$R" worktree prune; git -C "$R" worktree add -q "$S/vb" -B videos FETCH_HEAD; fi
for f in {choke,resign,loan,stroke,scam}.{mp4,jpg}; do [ -e "$S/videos/$f" ] || cp "$S/vb/$f" "$S/videos/" || true; done
# the chosen recording of every line of every film, and all older scripts
git -C "$R" fetch -q --depth 1 origin studio-archive && { git -C "$R" show FETCH_HEAD:voice.tar.gz | tar xzk -C "$S" 2>/dev/null || true; mkdir -p "$S/old"; git -C "$R" show FETCH_HEAD:scripts.tar.gz | tar xz -C "$S/old"; }
if [ -z "$NOPIP" ]; then
  pip install -q numpy pillow pythainlp python-crfsuite || pip install -q --break-system-packages numpy pillow pythainlp python-crfsuite
  [ -d "$S/asr" ] || { python3 -m venv "$S/asr"; "$S/asr/bin/pip" install -q faster-whisper numpy; }
  "$S/asr/bin/python" -c "from faster_whisper import WhisperModel as W; W('deepdml/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8')"
fi
echo "ready: $S"
