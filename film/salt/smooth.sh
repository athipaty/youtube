cd /tmp/claude-0/s/961694396455/scratchpad/b3d; n=$1; mkdir -p sm/$n sm/_$n; k=0
if [ $n = artery ] || [ $n = glombad ]; then L="0000 $(ls out/$n | cut -d. -f1) 0047 0047 0047"; SK=3; N=142; else L="0045 0046 0047 $(ls out/$n | cut -d. -f1) 0000 0001 0002 0003"; SK=9; N=144; fi
for f in $L; do ln -sf $PWD/out/$n/$f.jpg sm/_$n/$(printf %04d $k).jpg; k=$((k+1)); done
ffmpeg -v error -y -framerate 8 -i sm/_$n/%04d.jpg -vf "minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,trim=start_frame=$SK:end_frame=$((SK+N)),setpts=PTS-STARTPTS" -fps_mode passthrough -start_number 0 -q:v 2 sm/$n/%04d.jpg; rm -r sm/_$n; echo $n $(ls sm/$n | wc -l)
