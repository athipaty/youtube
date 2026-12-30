cd @STUDIO@; cd ride; for k in 0 1 2; do node film62.cjs render $k 3 & done; wait; ls f62 | wc -l
