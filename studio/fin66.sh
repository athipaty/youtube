cd @STUDIO@; export NODE_PATH=$(npm root -g); rm -rf ride/f65 ride/f66 c66; mkdir -p ride/f66 c66
(node makestory66.cjs > ms66.txt 2>&1 & (cd ride; for k in 0 1 2; do node film66.cjs render $k 3 & done; wait); wait); cat ms66.txt; bash enc2.sh 66 f66 blacktusk.mp4 2>&1 | tail -5
for i in 0 1 2 3 4 5 6; do ffmpeg -v error -y -ss $((i*18)) -t 20 -i blacktusk.mp4 -ac 1 -ar 16000 c66/$i.wav; done; ffmpeg -v error -y -ss 1 -i blacktusk.mp4 -vf "fps=1/4.4,scale=230:-1,tile=9x3" -frames:v 1 e66.jpg; ls $PWD/c66/*.wav | HF_HUB_OFFLINE=1 timeout 250 asr/bin/python heard.py
