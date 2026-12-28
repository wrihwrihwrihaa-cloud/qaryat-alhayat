#!/usr/bin/env bash
# يجهّز مشروع Xcode من الصفر على جهاز البناء
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
[ -d ios ] || npx cap add ios
npx cap sync ios
APP=ios/App/App; PLIST=$APP/Info.plist; PROJ=ios/App/App.xcodeproj/project.pbxproj; PB=/usr/libexec/PlistBuddy
put() { $PB -c "Delete :$1" "$PLIST" 2>/dev/null || true; $PB -c "Add :$1 $2 $3" "$PLIST"; }
put CFBundleDisplayName string "قرية الحياة"
put CFBundleDevelopmentRegion string ar
put ITSAppUsesNonExemptEncryption bool false
put UIRequiresFullScreen bool true
$PB -c "Delete :UISupportedInterfaceOrientations" "$PLIST" 2>/dev/null || true
$PB -c "Add :UISupportedInterfaceOrientations array" -c "Add :UISupportedInterfaceOrientations:0 string UIInterfaceOrientationPortrait" "$PLIST"
cp assets/icon.png "$APP/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png"
for f in "$APP"/Assets.xcassets/Splash.imageset/*.png; do cp assets/splash.png "$f"; done
# آيفون فقط، ورقم بناء جديد كل مرة
sed -i '' -E 's/TARGETED_DEVICE_FAMILY = "?1,2"?;/TARGETED_DEVICE_FAMILY = 1;/g' "$PROJ"
sed -i '' -E "s/CURRENT_PROJECT_VERSION = [^;]+;/CURRENT_PROJECT_VERSION = ${PROJECT_BUILD_NUMBER:-1};/g; s/MARKETING_VERSION = [^;]+;/MARKETING_VERSION = 1.0.0;/g" "$PROJ"
cp scripts/PrivacyInfo.xcprivacy "$APP/PrivacyInfo.xcprivacy"
ruby -e "require 'xcodeproj'" 2>/dev/null || gem install xcodeproj --no-document
ruby scripts/add-privacy.rb
echo "iOS project ready"
