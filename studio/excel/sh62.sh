# sh44.sh est|voice t1..t27 : three browsers at once
cd @STUDIO@/ride; export NODE_PATH=$(npm root -g); m=$1; shift; a=("$@"); for i in 0 1 2; do timeout 105 node film62.cjs sheet ../v$i.jpg $m ${a[@]:$((i*9)):9} 2>&1 | grep -v '^{"D"' | cut -c1-500 & done; wait; cd ..; ffmpeg -v error -y -i v0.jpg -i v1.jpg -i v2.jpg -filter_complex vstack=3 v.jpg
