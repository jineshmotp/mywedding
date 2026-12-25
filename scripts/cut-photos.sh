#!/bin/sh
# Takes the people out of their photographs and fades the edges, so that they stand in the page's own
# background. Everything happens on this Mac (Apple Vision); needs Xcode's swiftc, ImageMagick and cwebp.
#   scripts/cut-photos.sh            makes public/images/*_cut.webp again
set -e
cd "$(dirname "$0")/.."
work=$(mktemp -d)
swiftc -O scripts/cut-out.swift -o "$work/cut"
images=$PWD/public/images

# name, how: people | soft (only soft edges), and the share of the picture that fades: left right top bottom
one() {
  name=$1 how=$2 left=$3 right=$4 top=$5 bottom=$6
  size=$(magick identify -format '%wx%h' "$images/$name.webp")
  w=${size%x*} h=${size#*x}
  # Ramps along each side; the cosine keeps them free of visible lines.
  magick -size "${w}x1" xc:white -colorspace gray -depth 16 -fx "(0.5-0.5*cos(pi*min(1,(i+0.5)/(w*$left))))*(0.5-0.5*cos(pi*min(1,(w-i-0.5)/(w*$right))))" -resize "${w}x${h}!" "$work/across.png"
  magick -size "1x${h}" xc:white -colorspace gray -depth 16 -fx "(0.5-0.5*cos(pi*min(1,(j+0.5)/(h*$top))))*(0.5-0.5*cos(pi*min(1,(h-j-0.5)/(h*$bottom))))" -resize "${w}x${h}!" "$work/down.png"
  magick "$work/across.png" "$work/down.png" -compose multiply -composite "$work/mask.png"
  if [ "$how" = people ]; then
    (cd "$work" && ./cut "$images/$name.webp" >/dev/null)
    # One pixel in, so that no light rim of the old background is left.
    magick "$work/$name-fg.png" -colorspace gray -morphology Erode Disk:1.3 -blur 0x0.7 "$work/mask.png" -compose multiply -composite "$work/mask.png"
  fi
  magick "$images/$name.webp" "$work/mask.png" -alpha off -compose CopyOpacity -composite "$work/$name.png"
  cwebp -quiet -q 84 -alpha_q 90 "$work/$name.png" -o "$images/${name}_cut.webp"
}
one couple_main people 0.02 0.16 0.001 0.26
one groom people 0.2 0.16 0.001 0.28
one bride people 0.06 0.2 0.001 0.28
one couple_hands people 0.16 0.16 0.2 0.24
one couple_hands2 soft 0.24 0.2 0.22 0.42
cwebp -quiet -q 82 -alpha_q 90 -resize 640 0 "$work/couple_main.png" -o "$images/couple_main_cut-640.webp"
rm -r "$work"
