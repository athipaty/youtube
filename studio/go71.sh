cd @STUDIO@; python3 gen71.py && python3 asm71.py && bash mk71.sh && sleep 3 && timeout 100 bash shots71.sh ${1:-est} ${2:-0.75} "${3:-0 1 2}" | grep -v '"D"' | cut -c1-400
