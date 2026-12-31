cd @STUDIO@; export NODE_PATH=$(npm root -g); rm -rf ride/f70 ride/f71 c71; mkdir -p ride/f71 c71
(node makestory71.cjs > ms71.txt 2>&1 & (cd ride; for k in 0 1 2; do node film71.cjs render $k 3 & done; wait); wait); cat ms71.txt; bash enc2.sh 71 f71 lightbulb.mp4 2>&1 | tail -5
for i in 0 1 2 3 4 5 6 7 8 9; do ffmpeg -v error -y -ss $((i*18)) -t 20 -i lightbulb.mp4 -ac 1 -ar 16000 c71/$i.wav; done; ffmpeg -v error -y -ss 1 -i lightbulb.mp4 -vf "fps=1/3.5,scale=230:-1,tile=9x5" -frames:v 1 e71.jpg; ls $PWD/c71/*.wav | HF_HUB_OFFLINE=1 timeout 250 asr/bin/python heard.py
