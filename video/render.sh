cd /tmp/film; CH=$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-*/chrome-headless-shell)
npx remotion render /tmp/film/build ${FILM:-film} out/raw.mp4 --browser-executable="$CH" --concurrency=4 --crf=17 --jpeg-quality=92 --timeout=90000 --log=info > render.log 2>&1; echo "exit $?" >> render.log
