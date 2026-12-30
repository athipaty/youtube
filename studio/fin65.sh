cd @STUDIO@; export NODE_PATH=$(npm root -g); rm -rf ride/f64 ride/f65 c65; mkdir -p ride/f65 c65
(node makestory65.cjs > ms65.txt 2>&1 & (cd ride; for k in 0 1 2; do node film65.cjs render $k 3 & done; wait); wait); cat ms65.txt; bash enc2.sh 65 f65 nansalt.mp4 2>&1 | tail -5
for i in 0 1 2 3 4 5 6 7 8; do ffmpeg -v error -y -ss $((i*18)) -t 20 -i nansalt.mp4 -ac 1 -ar 16000 c65/$i.wav; done; ffmpeg -v error -y -ss 1 -i nansalt.mp4 -vf "fps=1/5.6,scale=230:-1,tile=9x3" -frames:v 1 e65.jpg; ls $PWD/c65/*.wav | HF_HUB_OFFLINE=1 timeout 250 asr/bin/python heard.py
