cd @STUDIO@; export NODE_PATH=$(npm root -g); rm -rf ride/f73 ride/f74 c74; mkdir -p ride/f74 c74
(node makestory74.cjs > ms74.txt 2>&1 & (cd ride; for k in 0 1 2; do node film74.cjs render $k 3 & done; wait); wait); cat ms74.txt; bash enc2.sh 74 f74 calf.mp4 2>&1 | tail -5
for i in 0 1 2 3 4 5 6 7 8 9; do ffmpeg -v error -y -ss $((i*18)) -t 20 -i calf.mp4 -ac 1 -ar 16000 c74/$i.wav; done; ffmpeg -v error -y -ss 1 -i calf.mp4 -vf "fps=1/3.5,scale=230:-1,tile=9x5" -frames:v 1 e74.jpg; ls $PWD/c74/*.wav | HF_HUB_OFFLINE=1 timeout 250 asr/bin/python heard.py
