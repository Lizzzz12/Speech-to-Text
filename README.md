# 🎤 Speech to Text App (Expo)

A simple React Native app built with Expo that records audio and converts it into text.

---

## 🚀 Getting Started

Follow these steps to run the project locally.

---

## 📦 1. Install dependencies

Make sure you have:

* Node.js (recommended: LTS version)
* npm or yarn

Then install Expo CLI:

```bash
npm install -g expo-cli
```

---

## 📱 2. Create Expo project (if needed)

Since this repo contains only `index.jsx`, you need to create a base Expo app:

```bash
npx create-expo-app my-app
cd my-app
```

---

## 📂 3. Replace files

* Replace the default `App.js` or `index.js` with the provided `index.jsx`
* Make sure file structure matches:

```
my-app/
  ├── App.js (or index.jsx)
  ├── package.json
```

---

## 📥 4. Install required packages

Inside your project folder:

```bash
npm install
```

If using audio features:

```bash
npx expo install expo-av
```

If using icons:

```bash
npx expo install @expo/vector-icons
```

---

## ▶️ 5. Run the app

Start the development server:

```bash
npx expo start
```

---

## 📲 6. Open on device

* Scan QR code with **Expo Go app** (Android/iOS)
* Or press:

  * `w` → open in browser
  * `a` → Android emulator
  * `i` → iOS simulator

---


## ✨ Features

* 🎤 Audio recording
* 📝 Speech-to-text display
* 📜 Simple UI for transcription
