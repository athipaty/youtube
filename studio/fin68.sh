cd @STUDIO@; export NODE_PATH=$(npm root -g); rm -rf ride/f67 ride/f68 c68; mkdir -p ride/f68 c68
(node makestory68.cjs > ms68.txt 2>&1 & (cd ride; for k in 0 1 2; do node film68.cjs render $k 3 & done; wait); wait); cat ms68.txt; bash enc2.sh 68 f68 chilemine.mp4 2>&1 | tail -5
for i in 0 1 2 3 4 5 6 7 8 9; do ffmpeg -v error -y -ss $((i*18)) -t 20 -i chilemine.mp4 -ac 1 -ar 16000 c68/$i.wav; done; ffmpeg -v error -y -ss 1 -i chilemine.mp4 -vf "fps=1/3.5,scale=230:-1,tile=9x5" -frames:v 1 e68.jpg; ls $PWD/c68/*.wav | HF_HUB_OFFLINE=1 timeout 250 asr/bin/python heard.py
