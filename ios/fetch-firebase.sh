#!/bin/sh
# Puts Firebase (accounts, saving) and Google sign-in into Vendor/xcf, ready-built from Firebase's release.
# Only the parts Hala uses are kept: no Analytics or ad measurement. Run once from ios/: sh fetch-firebase.sh
set -e
V=12.19.3
cd "$(dirname "$0")"
rm -rf Vendor && mkdir -p Vendor/xcf && cd Vendor
curl -fL -o Firebase.zip "https://github.com/firebase/firebase-ios-sdk/releases/download/$V/Firebase.zip"
unzip -q Firebase.zip && rm Firebase.zip
for f in Firebase/FirebaseAnalytics/FBLPromises.xcframework Firebase/FirebaseAnalytics/FirebaseCore.xcframework \
         Firebase/FirebaseAnalytics/FirebaseCoreInternal.xcframework Firebase/FirebaseAnalytics/FirebaseInstallations.xcframework \
         Firebase/FirebaseAnalytics/GoogleUtilities.xcframework Firebase/FirebaseAnalytics/nanopb.xcframework \
         Firebase/FirebaseAuth/*.xcframework Firebase/FirebaseFirestore/*.xcframework Firebase/GoogleSignIn/*.xcframework; do
  n=$(basename "$f"); [ -e "xcf/$n" ] || cp -RP "$f" xcf/
done
rm -rf Firebase
echo "Firebase $V is in Vendor/xcf"
