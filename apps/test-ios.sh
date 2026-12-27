#!/bin/bash
# Builds for the simulator, starts the app on an iPhone and saves pictures in shots/.
set -e; mkdir -p shots
ID=$(xcrun simctl list devices available | grep -E "^ +iPhone" | head -1 | grep -oE "[0-9A-F-]{36}")
xcodebuild -quiet -project ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination "id=$ID" -derivedDataPath build CODE_SIGNING_ALLOWED=NO build
xcrun simctl boot "$ID" || true; xcrun simctl bootstatus "$ID"
xcrun simctl install "$ID" build/Build/Products/Debug-iphonesimulator/App.app
xcrun simctl launch "$ID" com.bogbrawl.game
sleep 30; xcrun simctl io "$ID" screenshot shots/1-start.png
sleep 5; xcrun simctl spawn "$ID" launchctl list | grep com.bogbrawl.game
