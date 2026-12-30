S=@STUDIO@; cd /home/user/youtube; C=$1; shift
CH=$C node $S/mock.cjs > $S/mock$$.log 2>&1 & M=$!
python3 -m http.server 5199 -d $S/ptest2 > $S/prev$$.log 2>&1 & V=$!
sleep 1.5; for t in $@; do CH=$C timeout 60 node $S/$t.cjs > $S/$t.txt 2>&1; echo "$t $(grep -c PASS $S/$t.txt)/$(grep -cE 'PASS|FAIL|Error' $S/$t.txt)"; grep -E 'FAIL|ERR' $S/$t.txt; done; kill $M $V; sleep 1
