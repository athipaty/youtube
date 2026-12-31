cd @STUDIO@; export NODE_PATH=$(npm root -g); rm -rf ride/f69 ride/f70 c70; mkdir -p ride/f70 c70
(node makestory70.cjs > ms70.txt 2>&1 & (cd ride; for k in 0 1 2; do node film70.cjs render $k 3 & done; wait); wait); cat ms70.txt; bash enc2.sh 70 f70 phayao5.mp4 2>&1 | tail -5
for i in 0 1 2 3 4 5 6 7 8 9; do ffmpeg -v error -y -ss $((i*18)) -t 20 -i phayao5.mp4 -ac 1 -ar 16000 c70/$i.wav; done; ffmpeg -v error -y -ss 1 -i phayao5.mp4 -vf "fps=1/3.5,scale=230:-1,tile=9x5" -frames:v 1 e70.jpg; ls $PWD/c70/*.wav | HF_HUB_OFFLINE=1 timeout 250 asr/bin/python heard.py
