# shots68.sh est|voice frac -> v0..v2.jpg, one picture for every shot
cd @STUDIO@/ride; export NODE_PATH=$(npm root -g); true
for i in ${3:-0 1 2}; do timeout 110 node film68.cjs sheet ../v$i.jpg $1 shots $2 $((i*18)) $((i*18+18)) 2>&1 | cut -c1-600 & done; wait
