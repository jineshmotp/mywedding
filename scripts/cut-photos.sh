#!/bin/sh
# Makes the pictures of the invitation from the couple's own photographs and watercolours: people without their background,
# drawn in pencil and watercolour, engagement prints, and the cloth of the opening curtain. All of it happens on this Mac
# (Apple Vision); the photographs themselves are only read. Needs swiftc, ImageMagick, cwebp and playwright-core.
#   scripts/cut-photos.sh [folder with the photographs]
set -e
cd "$(dirname "$0")/.."
from=${1:-$HOME/Downloads/engagment}
out=$PWD/public/images
work=$(mktemp -d)
swiftc -O scripts/cut-out.swift -o "$work/cut" &
swiftc -O -Ounchecked scripts/draw.swift -o "$work/draw" &
wait

# file, crop (or -), longest side in the page, name
take() {
  if [ "$2" = - ]; then crop=""; else crop="-crop $2 +repage"; fi
  magick "$from/$1" -auto-orient $crop -resize "$3x$3>" -strip "$work/$4.png"
  case $4 in ring_*) cwebp -quiet -q 82 "$work/$4.png" -o "$out/$4.webp";; esac
}
take IMG_6913.JPG - 1200 ring_1
take d7858978-81cb-4e69-8858-b9350af89c8a.JPG - 1200 ring_2
take d564b2a1-853c-496d-b4ab-fafad32da4be.JPG - 1200 ring_3
take IMG_6914.JPG - 1200 ring_4

# The five watercolours of the couple. Three came with a clear background, two on a painted checkerboard.
art=${2:-$HOME/Downloads}
node scripts/scenery.mjs "$work" seat steps bed grass
cp "$art/Watercolor Couple in Traditional Attire.png" "$work/hold.png"
cp "$art/Watercolour Couple in Traditional Attire.png" "$work/hand.png"
(cd "$work" && ./cut hold.png hand.png >/dev/null)
for n in hold hand; do magick "$work/$n-fg.png" -colorspace gray -morphology Erode Disk:1.5 -blur 0x0.7 "$work/$n-m.png"; done
# Bright checks left along the edge go, except beside his white mundu; the flowers in her hair stay.
magick "$work/hold.png" -colorspace gray -threshold 90% "$work/light.png"
magick "$work/hold-m.png" -threshold 50% -morphology Erode Disk:7 -negate "$work/rim.png"
magick -size 1024x1536 xc:white -fill black -draw "rectangle 0,890 535,1536" "$work/zone.png"
magick "$work/light.png" "$work/rim.png" -compose multiply -composite "$work/zone.png" -compose multiply -composite -blur 0x0.6 -negate "$work/keep.png"
magick -size 1024x1536 xc:black -fill white -draw "polygon 694,262 704,264 716,268 728,278 735,292 731,306 720,312 706,300 698,284" -blur 0x1 "$work/flower.png"
magick "$work/hold-m.png" "$work/keep.png" -compose multiply -composite "$work/flower.png" -compose lighten -composite "$work/hold-m.png"
for n in hold hand; do magick "$work/$n.png" "$work/$n-m.png" -alpha off -compose CopyOpacity -composite "PNG32:$work/$n-cut.png"; done
cp "$work/hold-cut.png" "$work/couple.png"; cp "$work/hand-cut.png" "$work/walk.png"
magick -size 1024x1536 xc:none "$work/seat.png" -composite "$art/Watercolor Portrait of Seated Indian Woman.png" -composite "PNG32:$work/keerthi.png"
magick -size 1220x1289 xc:none "$work/steps.png" -composite "$art/Affectionate Couple in Traditional Attire.png" -composite "PNG32:$work/seated.png"
# Grass over their feet, no wider than where they stand.
footing() { magick "$work/$1.png" \( "$work/grass.png" -crop "$2x90+$4+0" +repage \) -gravity south -geometry "+$3+0" -composite "PNG32:$work/$1.png"; }
footing couple 960 40 60; footing walk 1000 0 20; footing keerthi 1000 0 200; footing seated 1210 0 0
# He alone, brought to the middle, with flowers where his picture ends.
magick -size 924x1536 xc:none "$art/Smiling Man in Burgundy and Mundu.png" -composite "$work/bed.png" -gravity south -composite "PNG32:$work/jinesh.png"
# Each one whole, and in the two parts from which the page draws it line by line.
for n in couple walk keerthi seated jinesh; do
  (
  magick "$work/$n.png" -alpha extract "$work/$n-a.png"; magick "$work/$n.png" -alpha off "$work/$n-c.png"
  "$work/draw" "$work/$n-c.png" "$work/$n-a.png" "$work/$n" 1 ready
  cwebp -quiet -q 80 -alpha_q 90 "$work/$n.png" -o "$out/${n}_drawn.webp"
  magick "$work/$n-map.png" -resize "x4050>" "$work/$n-map.png"; cwebp -quiet -q 60 "$work/$n-map.png" -o "$out/${n}_map.webp"
  ) &
done
wait

# The curtain: his shirt and her skirt, with their own light and shade evened out, and the border of her saree.
# photograph, crop, colour, name
cloth() {
  magick "$from/$1" -auto-orient -crop "$2" +repage -colorspace gray -resize 512x512! "$work/w.png"
  magick "$work/w.png" -blur 0x24 "$work/wb.png"
  magick "$work/w.png" "$work/wb.png" -compose Mathematics -define compose:args=0,-1.6,1.6,0.5 -composite "$work/weave.png"
  magick "$work/weave.png" \( +clone -flop \) +append \( +clone -flip \) -append -resize 512x512! "$work/weave.png"
  magick -size 512x512 "xc:$3" "$work/weave.png" -compose Overlay -composite -strip "$work/$4.png"
  cwebp -quiet -q 80 "$work/$4.png" -o "$out/$4.webp"
}
cloth IMG_6911.JPG 270x270+1425+3060 "#5b1a47" cloth_his
cloth IMG_6918.JPG 230x230+2615+4840 "#0f4a40" cloth_hers
# Four repeats of the border, turned upright; the points of the lace are cut free of the cloth behind them.
magick "$from/IMG_6918.JPG" -auto-orient -crop 560x1000+1980+4500 +repage -background none -rotate -20 +repage -resize 1000x -crop 162x468+386+238 +repage "$work/lace.png"
magick -size 162x468 xc:black -fill white -draw "polygon 160,-9 9,-9 4,0 42,60 7,117 44,175 8,232 40,292 4,352 36,410 4,468 9,477 160,477" -blur 0x0.8 "$work/lace-m.png"
magick "$work/lace.png" -modulate 190,120 -sigmoidal-contrast 3x40% -fill "#ffcf7a" -colorize 16 "$work/lace-m.png" -alpha off -compose CopyOpacity -composite "$work/lace-c.png"
cwebp -quiet -q 84 "$work/lace-c.png" -o "$out/lace.webp"
rm -r "$work"
