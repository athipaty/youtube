S=@STUDIO@
grp(){ g=$1; n=$2; export PROC=$3; shift 3; timeout 100 unshare -n bash -c "python3 $S/lo.py; bash $S/$g $*" > $S/g$n.out 2>&1; }; rm -f $S/g?.out
( (grp go2.sh 1 3 '""' covertest listtest) & (grp go2.sh 2 3 '""' oldtest pltest posttest; grp go3.sh 7 2 '""' idtest linktest gonetest copytest tagtest widetest) & (grp go2.sh 3 2 '""' missprod deftest; grp go2.sh 6 2 '""' fbtest) & (grp go2.sh 4 2 '""' histtest restest prodtest afftest futtest; grp go2.sh 5 2 empty schtest uptest lanetest) & wait ); cat $S/g?.out | cut -c1-300
