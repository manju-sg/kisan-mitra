import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyBYr8LmdCeYNhGyf_uD73xGjScdUGtIhLw",
  authDomain: "farmer-e334f.firebaseapp.com",
  projectId: "farmer-e334f",
  storageBucket: "farmer-e334f.firebasestorage.app",
  messagingSenderId: "939067521543",
  appId: "1:939067521543:web:f6a99f180e9324b6bb08a2",
  measurementId: "G-ZZ8NEGK307"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let initializedAuth;
try {
  initializedAuth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch (error) {
  initializedAuth = getAuth(app);
}

export const auth = initializedAuth;
export const db = getFirestore(app);
