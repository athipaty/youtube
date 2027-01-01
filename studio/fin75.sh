cd @STUDIO@; export NODE_PATH=$(npm root -g); rm -rf ride/f74 ride/f75 c75; mkdir -p ride/f75 c75
(node makestory75.cjs > ms75.txt 2>&1 & (cd ride; for k in 0 1 2; do node film75.cjs render $k 3 & done; wait); wait); cat ms75.txt; bash enc2.sh 75 f75 escalator.mp4 2>&1 | tail -5
for i in 0 1 2 3 4 5 6 7 8 9; do ffmpeg -v error -y -ss $((i*18)) -t 20 -i escalator.mp4 -ac 1 -ar 16000 c75/$i.wav; done; ffmpeg -v error -y -ss 1 -i escalator.mp4 -vf "fps=1/3.5,scale=230:-1,tile=9x5" -frames:v 1 e75.jpg; ls $PWD/c75/*.wav | HF_HUB_OFFLINE=1 timeout 250 asr/bin/python heard.py
