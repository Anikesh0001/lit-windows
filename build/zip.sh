#!/bin/sh
# Packs extension/ as public/lit-apply.zip, with one folder inside called lit-apply.
cd "$(dirname "$0")/.." && t=$(mktemp -d) && cp -R extension "$t/lit-apply" && find "$t" -name .DS_Store -delete && rm -f public/lit-apply.zip && o="$PWD/public/lit-apply.zip" && (cd "$t" && zip -qrX "$o" lit-apply) && unzip -l "$o" | tail -1
