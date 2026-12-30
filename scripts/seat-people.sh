#!/bin/bash
# Seats the painted people in their 3D sets: seat-people.sh <folder with the cut-outs> <folder with the renders of make.sh sets>
# Cut-outs (PNG, clear background, nothing under the feet): couple, walk, keerthi, seated, jinesh. Writes each drawing, its
# pencil map, the sets behind and in front, and one whole picture for the plain page and the album.
set -euo pipefail
cut=$1; made=$2; cd "$(dirname "$0")/.."; out=$PWD/public/images; work=$(mktemp -d)
[ -x "${DRAW:-}" ] || { DRAW=$work/draw; swiftc -O -Ounchecked scripts/draw.swift -o "$DRAW"; }
one() {
  local n=$1 w h t; read -r w h <<<"$(identify -format '%w %h' "$cut/$n.png")"; t=$((h * 62 / 100))
  # The same light as the place: softer darks, a little less colour, a touch of warm sun, and dimmer towards the ground.
  magick -size "${w}x$t" xc:white -size "${w}x$((h - t))" gradient:white-"$2" -append "$work/$n-s.png"
  magick "$cut/$n.png" -alpha extract -morphology Erode Disk:0.8 -blur 0x0.6 "$work/$n-a.png"
  magick "$cut/$n.png" -background "$3" -alpha background -alpha off +sigmoidal-contrast 1.5x45% -modulate 101,90 -fill '#ffd9a0' -colorize 5 "$work/$n-s.png" -compose multiply -composite "$work/$n-c.png"
  magick "$work/$n-c.png" "$work/$n-a.png" -alpha off -compose CopyOpacity -composite "PNG32:$work/$n.png"
  "$DRAW" "$work/$n-c.png" "$work/$n-a.png" "$work/$n" 1 ready
  cwebp -quiet -q 80 -alpha_q 90 "$work/$n.png" -o "$out/${n}_drawn.webp"
  magick "$work/$n-map.png" -resize "x4050>" "$work/$n-map.png"; cwebp -quiet -q 60 "$work/$n-map.png" -o "$out/${n}_map.webp"
}
one couple '#d6c9ab' '#5a4a3a' & one walk '#d6c9ab' '#5a4a3a' & wait; one keerthi '#d6bfa4' '#1f4a38' & one jinesh '#dccba8' '#5a4a3a' & wait; one seated '#d9b9a2' '#5a3a34'
# He leans sideways against the post of the board, and his shadow falls on it.
magick -size 924x1536 xc:none "$work/jinesh.png" -composite -background none -virtual-pixel none -distort SRT '462,1536 1 -5' "PNG32:$work/jinesh-l.png"
for b in board:1684 board-tall:1044; do left=${b#*:} b=${b%:*}
  size=$(identify -format '%wx%h' "$made/$b.png"); magick -size "$size" xc:black \( "$work/jinesh-l.png" -alpha extract \) -geometry +$left+212 -composite -blur 0x13 -evaluate multiply 0.62 "$work/s.png"; magick "$made/$b.png" -alpha extract "$work/s.png" -compose multiply -composite "$work/s2.png"
  magick -size "$size" xc:'#2a1a08' "$work/s2.png" -alpha off -compose CopyOpacity -composite "PNG32:$work/s3.png"; magick "$made/$b.png" "$work/s3.png" -compose over -composite "PNG32:$work/$b.png"; cwebp -quiet -q 84 -alpha_q 90 "$work/$b.png" -o "$out/$b.webp"; done
# The couple's shadow on the steps: close under them, and a longer soft one away from the late sun.
for b in porch:46:1329:1012 porch-tall:42:500:1218; do IFS=: read -r b k left top <<<"$b"; size=$(identify -format '%wx%h' "$made/$b.png")
  for s in 5:9:16:0.6 34:20:30:0.42; do IFS=: read -r dx dy soft deep <<<"$s"; magick -size "$size" xc:black \( "$work/seated.png" -alpha extract -resize "$k%" \) -geometry "+$((left + dx))+$((top + dy))" -composite -blur "0x$soft" -evaluate multiply "$deep" "$work/s$dx.png"; done
  magick "$work/s5.png" "$work/s34.png" -compose lighten -composite "$work/s.png"; magick -size "$size" xc:'#24130a' "$work/s.png" -alpha off -compose CopyOpacity -composite "PNG32:$work/s3.png"; magick "$made/$b.png" "$work/s3.png" -compose over -composite "$work/$b.png"; cwebp -quiet -q 82 "$work/$b.png" -o "$out/$b.webp"; done
# Whole pictures: size, then behind (its name, size and place), the people, in front.
whole() { local n=$1 s=$2; shift 2; magick -size "$s" xc:none "$@" "PNG32:$work/$n-w.png"; cwebp -quiet -q 80 -alpha_q 88 "$work/$n-w.png" -o "$out/${n}_whole.webp"; }
whole couple 1024x1536 "$work/couple.png" -composite "$made/turf.png" -geometry -138+1322 -composite
whole walk 1024x1535 "$work/walk.png" -composite "$made/turf.png" -geometry -138+1322 -composite
whole jinesh 2000x1744 "$work/board-tall.png" -geometry +0+0 -composite "$work/jinesh-l.png" -geometry +1060+200 -composite "$made/bed.png" -geometry +902+1364 -composite
whole keerthi 1560x1900 \( "$made/seat-tall.png" -resize 2000x \) -geometry -140-600 -composite "$work/keerthi.png" -geometry +100+300 -composite
whole seated 1820x2200 \( "$work/porch-tall.png" -resize 2520x \) -geometry -350-1230 -composite \( "$work/seated.png" -resize 70% \) -geometry +483+800 -composite
for n in seat seat-tall; do cwebp -quiet -q 80 "$made/$n.png" -o "$out/$n.webp"; done
cwebp -quiet -q 78 "$made/turf.png" -o "$out/turf.webp"; cwebp -quiet -q 80 "$made/bed.png" -o "$out/bed.webp"
rm -r "$work"
