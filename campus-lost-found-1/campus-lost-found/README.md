# Campus Lost & Found

A React Native (Expo) app where students post photos of found items — with location and time — and other students can browse and claim what's theirs. Each college is an isolated space, scoped by verified college email.

## Stack
- **Expo / React Native** — cross-platform mobile app
- **Firebase Auth** — email/password login, restricted to verified college email domains
- **Firestore** — item posts, user profiles
- **Firebase Storage** — item photos

## Project structure
```
campus-lost-found/
  App.js
  app.json
  firestore.rules
  src/
    config/
      firebase.js       <- your Firebase project keys go here
      colleges.js        <- add every college + its email domain + campus locations here
    context/
      AuthContext.js      <- exposes { user, profile, initializing } app-wide
    navigation/
      AppNavigator.js
    screens/
      LoginScreen.js
      SignUpScreen.js
      HomeScreen.js        <- browse/filter feed
      PostItemScreen.js    <- camera + post flow
      ItemDetailScreen.js  <- claim / confirm / reject flow
    services/
      authService.js
      itemService.js
```

## Setup

1. **Install dependencies**
   ```
   npm install -g expo-cli
   cd campus-lost-found
   npm install
   ```

2. **Create a Firebase project**
   - Go to https://console.firebase.google.com → Add project
   - Add a **Web app** (yes, even for React Native — use the web SDK)
   - Enable **Authentication → Email/Password**
   - Enable **Firestore Database** (start in production mode)
   - Enable **Storage**
   - Copy your config values into `src/config/firebase.js`

3. **Deploy the security rules**
   ```
   npm install -g firebase-tools
   firebase login
   firebase init firestore   # point it at this project, use the existing firestore.rules
   firebase deploy --only firestore:rules
   ```

4. **Register your college(s)**
   Edit `src/config/colleges.js` — add each college's email domain and the list of campus locations (library, canteen, hostel blocks, etc.) that will show up as filter/location options. This one file is what makes the app "work per college": a student's signup email domain determines which college's data they see, and every Firestore query is filtered by `collegeId`.

5. **Run it**
   ```
   npx expo start
   ```
   Scan the QR code with Expo Go on your phone, or press `a`/`i` for an emulator.

## How the college isolation works
- On signup, the user's email domain is matched against `colleges.js`. If it doesn't match a known college, signup is rejected.
- Every user document stores a `collegeId`.
- Every item document stores a `collegeId` when created.
- Firestore security rules (see `firestore.rules`) enforce that a user can only read/write items where `item.collegeId == their own collegeId` — this is checked server-side, not just in the app, so it can't be bypassed.

## The claim flow (built to reduce false claims)
1. Finder posts a photo + description + location + time → status: `unclaimed`
2. A student who lost it taps "This is mine" → status: `pending_claim`, tagged with their name
3. The finder sees who's claiming it and can message them off-app (or use in-app chat if you add one later) to verify details before confirming
4. Finder taps **Confirm** → status: `claimed`, or **Reject** → reopens as `unclaimed`

This finder-confirms step is what prevents random students from just claiming anything.

## What to build next (v2 ideas)
- In-app chat between finder and claimant (Firestore subcollection `items/{itemId}/messages`)
- Push notifications (Expo Notifications) when someone claims your found item, or when a new item matches a "lost item" alert you set up
- "I lost something" post type — separate from "I found something" — so both sides can post, and the app can auto-suggest matches
- Admin dashboard per college (a simple web app) to moderate disputed claims
- Auto-expire/archive items after 60–90 days

## Known limitations in this starter version
- No in-app messaging yet — claim flow assumes finder/claimant can identify each other by name and coordinate via other means (or you should add chat before real launch)
- No push notifications yet
- Category and location lists are fixed in `colleges.js`, not dynamic per-post
