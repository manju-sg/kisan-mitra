# 🌾 Kisan Mitra (किसान मित्र) — Smart Farmer Assistant

**Kisan Mitra** is a premium, highly responsive React Native (Expo) mobile dashboard designed to empower Indian farmers with real-time, actionable agricultural insights. Featuring a curated dark-forest green design system, the app provides instant access to local mandi prices, precision weather forecasts, government schemes, AI crop recommendations, and secure profile management.

---

## 📲 Download the App (Android APK)

You can download the pre-compiled Android release APK directly from this repository:

👉 **[Download Kisan Mitra APK (kisan-mitra.apk)](https://github.com/manju-sg/kisan-mitra/raw/main/apk/kisan-mitra.apk)** 🚀

*After downloading, open the `.apk` file on your Android device to install. Make sure to allow "Install from Unknown Sources" if prompted.*

---

## ✨ Features & Architecture

### 📈 Live Mandi Market Prices
*   **Government API Integration**: Fetches real-time commodity pricing data directly from government portals (`api.data.gov.in`).
*   **Smart Query & Caching**: Supports searching by local district/mandi names (e.g. *Agra*, *Haveri*) with a robust, client-side fallback query engine.
*   **Auto-Categorization**: Dynamically parses commodity lists into structured categories (Cereals, Vegetables, Fruits, Oilseeds, Pulses, and Spices) using local mapping filters.

### 🌤️ Live Weather & Farming Tips
*   **Accurate Geo-Tracking**: Automatically requests location permissions to query hyper-local weather feeds via `WeatherAPI`.
*   **Manual Override**: Allows manual city searches if GPS permissions are denied or disabled.
*   **Agricultural Forecasts**: Includes a 7-day forecast, rain probability bar charts, wind velocity, humidity tracker, and tailored tips (e.g., advising on sowing schedules or pesticide spraying depending on forecast).

### 🌱 Crop Advisor & Recommendation Engine
*   **Dynamic Matching**: Guides farmers on suitable crop recommendations, optimal sowing schedules, and fertilizer guidelines tailored to soil types, local temperature, and land acreage.

### 🏛️ Government Schemes
*   **Direct Subsidies & Benefits**: Lists curated central and state agricultural schemes with simple categorization, easy-to-read checklists, eligibility criteria, and step-by-step application instructions.
*   **Detail Modals**: Displays in-depth helpline numbers, department contacts, and official resource links in an overlay modal.

### 👤 Verified Farmer Profile
*   **Cloud Synchronization**: Securely stores and syncs personal farm profiles (land acreage, district, state, mobile number) into Cloud Firestore collections.
*   **Google Sign-in Auto-Population**: Automatically fetches and maps display names from the active Google Auth payload on initial login.
*   **Read-only Verified Fields**: Displays a secure, read-only verified email field to map to the unique authenticated Firebase account.

### 🔒 Secure Auth & Persistence
*   **One-tap Google SSO**: Integrated with Google Sign-in to prompt users with the native Google account picker sheet.
*   **Persistent Login Sessions**: Implemented React Native auth persistence via `@react-native-async-storage/async-storage`. Once logged in, the session persists securely across device reboots and app launches.

---

## 🛠️ Tech Stack & Design System
*   **Frontend**: React Native, Expo SDK 51, React Native Web
*   **Styling**: Premium custom dark mode with harmonious dark-forest hues (`#081510`, `#0D261A`, `#4CAF50`) utilizing glassmorphism-style borders and micro-animations.
*   **Authentication**: Firebase Authentication, `@react-native-google-signin/google-signin`
*   **Database**: Cloud Firestore
*   **API Sources**: Data.gov.in APMC Mandi Prices, WeatherAPI.com

---

## 📦 Project Structure

```text
farmer-app-copy/
├── android/               # Native Android project configuration & mipmaps
├── apk/                   # Compiled release APK directory
├── assets/                # App icons, splash screens, and custom logo assets
├── components/            # Reusable UI components (Header, Card, etc.)
├── data/                  # Custom state hooks and JSON static datasets
│   ├── marketData.js      # Global hook for Mandi price fetches and fallbacks
│   ├── weatherData.js     # Global hook for location and WeatherAPI queries
│   └── cropCategories.json
├── screens/               # Screen layouts
│   ├── LoginScreen.js
│   ├── HomeScreen.js
│   ├── WeatherScreen.js
│   ├── MarketPriceScreen.js
│   ├── CropRecommendationScreen.js
│   ├── SchemesScreen.js
│   └── ProfileScreen.js
├── App.js                 # Global navigation & cache controller
├── firebaseConfig.js      # Firebase SDK persistent initialization
└── package.json           # Project dependencies & scripts
```

---

## 🚀 Setup & Installation

### Prerequisites
Make sure you have Node.js, npm, and Expo CLI installed on your machine.

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/manju-sg/kisan-mitra.git
    cd kisan-mitra
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Run Development Server**:
    *   **Start Expo**:
        ```bash
        npm start
        ```
    *   **Run on Web**: Press `w` in the terminal or run:
        ```bash
        npm run web
        ```
    *   **Run on Android Device/Emulator**: Press `a` in the terminal or run:
        ```bash
        npm run android
        ```

4.  **Compiling Android Release Build**:
    To package a new version of the release APK locally:
    ```bash
    cd android
    ./gradlew assembleRelease
    ```
    The compiled binary will be generated under:
    `android/app/build/outputs/apk/release/app-release.apk`
