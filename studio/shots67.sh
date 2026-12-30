# shots67.sh est|voice frac -> v0..v2.jpg, one picture for every shot
cd @STUDIO@/ride; export NODE_PATH=$(npm root -g); rm -f ../v0.jpg ../v1.jpg ../v2.jpg
for i in 0 1 2; do timeout 110 node film67.cjs sheet ../v$i.jpg $1 shots $2 $((i*16)) $((i*16+16)) 2>&1 | cut -c1-600 & done; wait
