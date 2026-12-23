#!/bin/bash
# An iPhone with the iOS of autumn 2022, the kind that could not open the app before.
xcrun simctl list runtimes; sudo xcode-select -s "$(ls -d /Applications/Xcode_16*.app | sort -V | tail -1)" 
xcodebuild -downloadPlatform iOS -buildVersion "$1" 2>&1 | tail -3 || true
xcrun simctl list runtimes | grep -q "iOS $1" || { xcodes runtimes install "iOS $1" < /dev/null 2>&1 | tail -3; }
xcrun simctl list runtimes
bash safari-test/sim.sh "iPhone 11" iphone11-ios$1 "com.apple.CoreSimulator.SimRuntime.iOS-${1/./-}"
