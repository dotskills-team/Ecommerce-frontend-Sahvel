#!/bin/sh
# Copies out/ to a folder for hosts that reserve names starting with "_".
# Usage: npm run build:preview && sh scripts/pack-preview.sh <new-folder>
set -eu
dest=$1
mkdir "$dest"
cp -R out/. "$dest"
cd "$dest"
rm -rf _not-found* 404.html ./*.txt
mv _next n
rm -f n/static/*/_*.js
grep -rl '_next/' . | xargs sed -i 's#_next/#n/#g'
sed -i 's#href="/icon.svg#href="./icon.svg#' index.html
