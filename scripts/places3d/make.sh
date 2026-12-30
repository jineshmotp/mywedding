#!/bin/bash
# Renders the places and saves them for the site: make.sh <folder of the three package> <work folder> [part ...]
# Parts: skies stills loops inside sets. Needs Chrome, playwright-core (or PLAYWRIGHT=<its index.mjs>), cwebp, img2webp and ffmpeg. One job at a time, or the graphics card gives up.
set -euo pipefail
three=$1; work=$2; shift 2; here=$(cd "$(dirname "$0")" && pwd); out="$here/../../public/images"; mkdir -p "$work"
render() { node "$here/render.mjs" "$three" "$work" "$1"; }
still() { cwebp -quiet -q "$3" -alpha_q 85 -m 6 "$work/$1.png" -o "$out/$2.webp"; }
# name, milliseconds a picture, quality
moving() { img2webp -loop 0 -lossy -q "$4" -m 4 -d "$3" "$work/$1"/*.png -o "$out/$2.webp" >/dev/null; }
# The curtain's loops begin at the moment that the still shows.
film() { ffmpeg -v error -y -framerate 20 -i "$work/$1-film/%04d.jpeg" -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf "$2" -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an "$out/$1.mp4"; }
for part in "${@:-skies stills loops inside}"; do for p in $part; do case $p in
skies) render '[{"name":"sky_dawn","passes":1},{"name":"sky_day","passes":1},{"name":"sky_gold","passes":1},{"name":"sky_dusk","passes":1}]'; for n in dawn day gold dusk; do still sky_$n sky_$n 82; done ;;
stills) render '[{"name":"palakkad","passes":60,"still":0.52},{"name":"thrissur","passes":60,"still":0.3},{"name":"palakkad-tall","passes":60,"still":0.52},{"name":"thrissur-tall","passes":60,"still":0.3},{"name":"grove","passes":40}]'; still grove grove 80
  for n in palakkad thrissur palakkad-tall thrissur-tall; do still $n $n 80; done ;;
loops) for j in palakkad:0.52:0.667:28 thrissur:0.3:0.667:27 palakkad-tall:0.52:1:27 thrissur-tall:0.3:1:28; do IFS=: read -r n t s q <<<"$j"
  render "[{\"name\":\"$n-film\",\"scene\":\"$n\",\"passes\":9,\"frames\":120,\"still\":$t,\"scale\":$s,\"type\":\"jpeg\"}]"; film $n $q; done ;;
inside) render '[{"name":"engine","passes":16,"still":0.4894},{"name":"race","passes":8,"loop":2,"frames":20,"crop":[380,480,520,270]}]'
  render '[{"name":"near","passes":16}]'
  render '[{"name":"pooram","scene":"near","passes":16,"loop":2.4,"frames":24,"scale":0.7,"crop":[3400,380,1380,335]}]'
  render '[{"name":"distant","passes":16},{"name":"water","scene":"distant","passes":10,"loop":2.4,"frames":16,"crop":[1780,60,490,285]},{"name":"dam","scene":"distant","passes":10,"loop":2.4,"frames":16,"crop":[860,150,300,190]}]'
  still engine train 82; still near near 80; still distant far 80
  moving race race-moving 100 70; moving pooram pooram-moving 100 62; moving water falls-moving 150 62; moving dam dam-moving 150 62 ;;
sets) render '[{"name":"porch","passes":90,"scale":0.46},{"name":"porch-tall","passes":90,"scale":0.42},{"name":"seat","passes":50,"scale":0.62},{"name":"seat-tall","passes":50,"scale":0.62},{"name":"board","passes":50},{"name":"board-tall","passes":50},{"name":"turf","passes":60},{"name":"bed","passes":60}]' ;; # then scripts/seat-people.sh
esac; done; done
