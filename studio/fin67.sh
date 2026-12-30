cd @STUDIO@; export NODE_PATH=$(npm root -g); rm -rf ride/f66 ride/f67 c67; mkdir -p ride/f67 c67
(node makestory67.cjs > ms67.txt 2>&1 & (cd ride; for k in 0 1 2; do node film67.cjs render $k 3 & done; wait); wait); cat ms67.txt; bash enc2.sh 67 f67 tigerpit.mp4 2>&1 | tail -5
for i in 0 1 2 3 4 5; do ffmpeg -v error -y -ss $((i*18)) -t 20 -i tigerpit.mp4 -ac 1 -ar 16000 c67/$i.wav; done; ffmpeg -v error -y -ss 1 -i tigerpit.mp4 -vf "fps=1/3.5,scale=230:-1,tile=9x3" -frames:v 1 e67.jpg; ls $PWD/c67/*.wav | HF_HUB_OFFLINE=1 timeout 250 asr/bin/python heard.py
