cd @STUDIO@; export NODE_PATH=$(npm root -g)
python3 take2.py 62 5 เคาท์อิฟ รวมยอดใช้ > t62c.txt 2>&1; cut -c1-400 t62c.txt; echo missing:; python3 miss62.py
rm -rf ride/f61 ride/f62; mkdir -p ride/f62 c62; (node makestory62.cjs > ms62.txt 2>&1 & bash run62b.sh; wait); cat ms62.txt; bash enc2.sh 62 f62 excelsumif.mp4 2>&1 | tail -5
for i in 0 1 2 3; do ffmpeg -v error -y -ss $((i*18)) -t 20 -i excelsumif.mp4 -ac 1 -ar 16000 c62/$i.wav; done; ffmpeg -v error -y -ss 0.6 -i excelsumif.mp4 -vf "fps=1/2.65,scale=640:-1,tile=4x7" -frames:v 1 e62.jpg; ls $PWD/c62/*.wav | HF_HUB_OFFLINE=1 timeout 250 asr/bin/python heard.py
