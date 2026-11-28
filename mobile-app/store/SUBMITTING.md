# Building and submitting with Expo (EAS)

Everything below runs from the mobile-app folder in VS Code's Terminal.
Nothing is submitted until you run the submit commands yourself.

## Account deletion (done)
Apple requires that people can delete their account inside the app. It's at
Menu → Account → My Account → Delete My Account (also linked from Settings).
In App Store Connect's review notes, you can write: "Account deletion:
Menu → Account → My Account → Delete My Account."
For Google Play's "Delete account URL" use: https://mywordsmatter.app/account
(after signing in, the page has Delete My Account), or the privacy policy page.

## Review notes for Apple
Give App Review a test login (a Parent/Caregiver account with a schedule saved)
in App Store Connect → App Review Information, so they can try everything.

## One-time setup
1. `npm install -g eas-cli`
2. `eas login` (make a free Expo account at expo.dev if you don't have one)
3. `eas init`. This links the app to your Expo account and fills in app.json.
4. App identity is already set in app.json:
   - iOS bundle ID and Android package: `app.mywordsmatter`
   - These can't be changed after the first upload, so change them now if you
     want something different.
5. App Store Connect: create the app ("My" Apps → +), with bundle ID
   app.mywordsmatter. Copy its Apple ID number into eas.json → submit →
   production → ios → ascAppId.
6. Google Play Console: create the app. Make a service account key
   (Play Console → Setup → API access). Save it as
   mobile-app/google-play-service-account.json. It's already in .gitignore,
   so never share or commit it.

## Test builds
- `eas build --profile preview --platform android` gives an APK you can
  install on any Android phone.
- `eas build --profile production --platform ios`, then
  `eas submit --platform ios` sends it to TestFlight for testing on real
  iPhones. EAS takes care of the signing certificates. Let it.

## Release builds
1. `eas build --profile production --platform all`
2. `eas submit --profile production --platform ios`
3. `eas submit --profile production --platform android`. This uploads to the
   Internal testing track as a draft. Promote it to Production in the Play
   Console when you're ready.
4. In each store: add the screenshots, the text from STORE-LISTING.md, the
   privacy answers, and then send it for review.

Version numbers: build numbers go up automatically ("autoIncrement").
For a new release, change "version" in app.json (for example 1.0.0 → 1.1.0).
