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
# Whole pictures: behind (its name, size and place), the people, in front.
whole() { local n=$1 s; shift; s=$(identify -format '%wx%h' "$work/$n.png"); magick -size "$s" xc:none "$@" "PNG32:$work/$n-w.png"; cwebp -quiet -q 80 -alpha_q 88 "$work/$n-w.png" -o "$out/${n}_whole.webp"; }
whole couple "$work/couple.png" -composite "$made/turf.png" -geometry -138+1322 -composite
whole walk "$work/walk.png" -composite "$made/turf.png" -geometry -138+1322 -composite
whole jinesh "$work/jinesh.png" -composite "$made/bed.png" -geometry -158+1164 -composite
whole keerthi \( "$made/seat.png" -resize 1900x \) -geometry -440-900 -composite "$work/keerthi.png" -geometry +0+0 -composite
whole seated \( "$made/porch.png" -resize 3900x \) -geometry -1700-1350 -composite "$work/seated.png" -geometry +0+0 -composite
cwebp -quiet -q 82 "$made/porch.png" -o "$out/porch.webp"; cwebp -quiet -q 82 "$made/seat.png" -o "$out/seat.webp"
cwebp -quiet -q 78 "$made/turf.png" -o "$out/turf.webp"; cwebp -quiet -q 80 "$made/bed.png" -o "$out/bed.webp"
rm -r "$work"
