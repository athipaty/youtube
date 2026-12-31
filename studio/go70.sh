cd @STUDIO@; python3 gen70.py && python3 asm70.py && bash mk70.sh && sleep 3 && timeout 100 bash shots70.sh ${1:-est} ${2:-0.75} "${3:-0 1 2}" | grep -v '"D"' | cut -c1-400
