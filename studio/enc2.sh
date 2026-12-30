# enc.sh <story> <frames dir> <out>
cd @STUDIO@; M=$(ffmpeg -hide_banner -i story$1_raw.mp4 -vn -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | grep -oE "\-[0-9.]+"); G=$(python3 -c "print(round(-14.3-($M),2))")
ffmpeg -v error -y -framerate 30 -i ride/$2/%05d.jpg -i story$1_raw.mp4 -map 0:v -map 1:a -vf "setsar=1,format=yuv420p" -af "aresample=48000,volume=${G}dB,alimiter=limit=0.84:level=false" -c:v libx264 -preset faster -crf 24 -maxrate 3600k -bufsize 7M -c:a aac -b:a 192k -shortest -movflags +faststart $3
ls -la $3; ffprobe -v error -show_entries format=duration -of csv=p=0 $3; ffmpeg -hide_banner -i $3 -af ebur128 -vf "scale=180:-1,blackdetect=d=0.05" -f null - 2>&1 | grep -E " I:|black_start" | tail -2
