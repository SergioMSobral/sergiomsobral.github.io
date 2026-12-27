#!/bin/bash
# One imitation device: every screen upright, then on its side. sim.sh "<device type>" <short name>
TYPE="$1"; NAME="$2"; RT="$3"; U=http://127.0.0.1:8746
[ -z "$RT" ] && RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x['isAvailable'] and x['platform']=='iOS'];print(sorted(r,key=lambda x:[int(v) for v in x['version'].split('.')])[-1]['identifier'])")
ID=$(xcrun simctl create "$NAME" "$TYPE" "$RT") || { echo "$NAME: cannot make $TYPE on $RT"; exit 0; }
echo "$NAME: $TYPE, $RT, $ID"; echo "$ID $NAME" > /tmp/device
xcrun simctl boot "$ID"; xcrun simctl bootstatus "$ID" -b | tail -1
open -a Simulator --args -CurrentDeviceUDID "$ID"; sleep 8
count(){ if [ -f $OUT/results.txt ]; then grep -c "\"test\":\"$1" $OUT/results.txt || true; else echo 0; fi; }
waitfor(){ for i in $(seq 1 $2); do [ "$(count "$1")" -gt 0 ] && return 0; sleep 2; done; echo "$1: no answer"; xcrun simctl io "$ID" screenshot "$OUT/${NAME}__noanswer_$1.png"; return 1; }
touch $OUT/requests.txt
# opens a page and checks that Safari really asked for it; if not, tries again
go(){ for t in 1 2 3 4; do n=$(grep -cF "${1%%#*}" $OUT/requests.txt); xcrun simctl openurl "$ID" "$U/$1"; for i in $(seq 1 12); do sleep 2; [ "$(grep -cF "${1%%#*}" $OUT/requests.txt)" -gt "$n" ] && return 0; done; echo "$1: not asked for, try $t"; done; }
xcrun simctl openurl "$ID" "$U/warm.html"; sleep 12
turn(){ osascript -e 'tell application "Simulator" to activate' -e 'delay 1' -e "tell application \"System Events\" to key code $1 using command down" || osascript -e "tell application \"System Events\" to tell process \"Simulator\" to click menu item \"$2\" of menu \"Device\" of menu bar 1"; sleep 4; }
# TRY="0 0anim a ...": only the painted-text check, upright, once for each possible fix (walk.js, FIX); 0 = the site as it is, anim = with the sliding, as visitors see it, _2 = once more
if [ -n "$TRY" ]; then
  turn 123 "Rotate Left"; turn 124 "Rotate Right"
  for v in $TRY; do w="${v%%_*}"; f="${w%anim}"; q=""; [ "$f" != "$w" ] && q="&anim=1"; go "real/index.html?nobig=1&fix=$f$q&tag=$NAME-try$v-up"; waitfor "$NAME-try$v-up" 420; done
  xcrun simctl shutdown "$ID"; exit 0
fi
# PARTS="side:start:addon up:paid:start ...": only these stretches, from the first page up to (not with) the second, each opened afresh; for slow Macs, several at the same time
if [ -n "$PARTS" ]; then
  turn 123 "Rotate Left"; now=side
  for p in $PARTS; do
    IFS=: read d a b <<< "$p"
    if [ "$d" != "$now" ]; then if [ "$d" = up ]; then turn 124 "Rotate Right"; else turn 123 "Rotate Left"; fi; now=$d; fi
    h="#$a"; [ "$a" = start ] && h=""
    go "real/index.html?p=1&once=1&to=$b&tag=$NAME-$d-$a$h"; waitfor "$NAME-$d-$a" 900
  done
  xcrun simctl shutdown "$ID"; exit 0
fi
# on its side first: turning the phone also takes away Safari's own tip, which covers a corner
turn 123 "Rotate Left"
go "real/index.html?p=1&tag=$NAME-side"; waitfor "$NAME-side" 660
go "demos.html?b=$NAME"; waitfor "demos $NAME" 60
turn 124 "Rotate Right"
go "real/index.html?p=1&tag=$NAME-up"; waitfor "$NAME-up" 660
go "behave.html?s=390x660&b=$NAME"; waitfor "behave $NAME" 40
xcrun simctl openurl "$ID" "$U/real/app/index.html"; sleep 5; xcrun simctl io "$ID" screenshot "$OUT/${NAME}__app.png"
xcrun simctl shutdown "$ID"
grep -E "real/|warm|demos|behave" $OUT/requests.txt | head -70
