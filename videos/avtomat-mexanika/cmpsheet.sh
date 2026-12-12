#!/bin/bash
# cmpsheet.sh out.png t1 t2 ... : top row = reference, bottom row = remake (each 216x384)
out=$1; shift; args=(); n=0
T=$(mktemp -d -p "$PWD" cmp.XXXX)
for t in "$@"; do
  ffmpeg -v error -y -ss $t -i ref/ref.mp4 -frames:v 1 -vf scale=216:384 $T/r_$t.png
  ffmpeg -v error -y -i app/out/st_$t.png -vf scale=216:384 $T/m_$t.png
  ffmpeg -v error -y -i $T/r_$t.png -i $T/m_$t.png -filter_complex vstack $T/c_$t.png
  args+=(-i $T/c_$t.png); n=$((n+1))
done
ffmpeg -v error -y "${args[@]}" -filter_complex hstack=$n $out
rm -rf $T
