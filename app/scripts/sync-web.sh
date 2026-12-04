#!/bin/sh
# Copies the web build in the repo root into www/ so every file ships inside the app (nothing loads from a URL).
# The service worker and web manifest are left out: the app does not need them (the page only registers the worker on http/https).
set -e
cd "$(dirname "$0")/.."
R=..
rm -rf www && mkdir -p www
cp "$R/index.html" "$R/three.min.js" "$R/version.txt" www/
cp -R "$R/fonts" "$R/icons" www/
echo "www: build $(cat www/version.txt), $(du -sh www | cut -f1)"
