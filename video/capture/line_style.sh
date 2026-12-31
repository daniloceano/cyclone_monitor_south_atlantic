# The site dims the track line to 12% once a time is selected, and draws the line of the named cases in dark grey.
# For the video, the copy of the build in /tmp/site shows both clearly. The published site is not changed.
cd /tmp/site/site/out/_next/static/chunks && F=$(grep -lE 'weight:1.5,opacity:\.12' *.js) && [ -f "/tmp/$F.orig" ] || cp $F /tmp/$F.orig
sed -i 's/{color:"#ea580c",weight:1.5,opacity:\.12}/{color:"#ea580c",weight:3,opacity:.95}/; s/{color:"#334155",weight:2,opacity:\.8,dashArray:"5 5",interactive:!1}/{color:"#ffffff",weight:2.5,opacity:.9,interactive:!1}/' $F
grep -cE 'weight:3,opacity:\.95' $F; grep -c '"#ffffff",weight:2.5,opacity:.9' $F
