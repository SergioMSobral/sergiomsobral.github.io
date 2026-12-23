#!/bin/bash
# Safari on the Mac itself, many window sizes inside one page.
U=http://127.0.0.1:8746; defaults read /Applications/Safari.app/Contents/Info CFBundleShortVersionString
go(){ open -a Safari "$1"; for i in $(seq 1 60); do grep -q "\"test\":\"$2" $OUT/results.txt 2>/dev/null && return; sleep 2; done; echo "$2: no answer"; screencapture -x "$OUT/mac__noanswer.png"; }
go "$U/sizes.html?s=1440x790,1280x640,1024x768,1728x980&b=MacSafari-pc" "MacSafari-pc"
go "$U/sizes.html?s=820x1106,390x664,375x553,874x338&b=MacSafari-small" "MacSafari-small"
go "$U/demos.html?b=MacSafari" "demos MacSafari"
go "$U/behave.html?s=1366x768&b=MacSafari-pc" "behave MacSafari-pc"
go "$U/behave.html?s=390x664&b=MacSafari-phone" "behave MacSafari-phone"
open -a Safari "https://sergiomsobral.github.io/#now"; sleep 6; screencapture -x "$OUT/mac__live.png"
