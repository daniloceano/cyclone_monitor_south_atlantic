cd /tmp/film; rm -rf st; mkdir st
npx remotion bundle src/index.tsx --out-dir=/tmp/film/build --log=error >/dev/null || exit 1
CH=$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-*/chrome-headless-shell)
node still.cjs "$CH" "$1" $2 2>&1 | grep -v -i "memory\|docker"
ffmpeg -loglevel error -y -pattern_type glob -i 'st/*.jpeg' -vf "scale=800:-1,tile=${3:-3x5}" -frames:v 1 sheet.jpg
