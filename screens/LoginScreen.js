import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View, 
  ActivityIndicator, 
  Alert, 
  Platform, 
  KeyboardAvoidingView, 
  ScrollView,
  StatusBar,
  Image
} from 'react-native';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  GoogleAuthProvider, 
  getRedirectResult,
  getAuth,
  signInWithCredential
} from 'firebase/auth';
import { signInWithPopup } from "firebase/auth";
import { initializeApp, getApp, getApps } from 'firebase/app';
import { auth } from '../firebaseConfig'; 
import { Ionicons, FontAwesome } from '@expo/vector-icons'; 
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Configure Google Sign-In for native platform
if (Platform.OS !== 'web') {
  GoogleSignin.configure({
    webClientId: '939067521543-aqbkugd4orm7ov3jlfl0268odnkdv73m.apps.googleusercontent.com',
  });
}

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false); 
  const [showPassword, setShowPassword] = useState(false); 

  // Helper function to safely fetch or initialize a pure web-context Auth instance
  const getCleanWebAuth = () => {
    if (Platform.OS !== 'web') return auth;
    
    const firebaseConfig = {
      apiKey: "AIzaSyBYr8LmdCeYNhGyf_uD73xGjScdUGtIhLw",
      authDomain: "farmer-e334f.firebaseapp.com",
      projectId: "farmer-e334f",
      storageBucket: "farmer-e334f.firebasestorage.app",
      messagingSenderId: "939067521543",
      appId: "1:939067521543:web:f6a99f180e9324b6bb08a2",
    };

    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    return getAuth(app); 
  };

  // Listen for the incoming redirect authorization payload on page mount (web only)
  useEffect(() => {
    if (Platform.OS === 'web') {
      const cleanAuth = getCleanWebAuth();
      getRedirectResult(cleanAuth)
        .then((result) => {
          if (result) {
            console.log("Google redirect login successful:", result.user);
          }
        })
        .catch((error) => {
          console.error("Redirect Auth Error:", error);
        });
    }
  }, []);

  const showAlert = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // Support both raw email logins (containing @) and legacy username logins
  const formatEmail = (user) => {
    const trimmed = user.trim().toLowerCase();
    return trimmed.includes('@') ? trimmed : `${trimmed}@farmer.com`;
  };

  const handleAuth = async () => {
    if (!username || !password) {
      showAlert("Error", "Please enter both username/email and password.");
      return;
    }
    if (password.length < 6) {
      showAlert("Error", "Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    const resolvedEmail = formatEmail(username);

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, resolvedEmail, password);
        showAlert("Success", "Farmer account created successfully!");
      } else {
        await signInWithEmailAndPassword(auth, resolvedEmail, password);
      }
    } catch (error) {
      console.error(error);
      let errorMessage = "An error occurred. Please try again.";
      if (
        error.code === 'auth/invalid-credential' || 
        error.code === 'auth/wrong-password' || 
        error.code === 'auth/user-not-found'
      ) {
        errorMessage = "Invalid username/email or password.";
      } else if (error.code === 'auth/email-already-in-use') {
        errorMessage = "Username or Email is already taken.";
      }
      showAlert("Authentication Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);

    try {
      if (Platform.OS === "web") {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } else {
        // Native Google Sign-In Flow
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        try {
          await GoogleSignin.signOut();
        } catch (e) {
          // Ignore sign out errors if not previously signed in
        }
        const userInfo = await GoogleSignin.signIn();
        const idToken = userInfo.data?.idToken || userInfo.idToken;
        if (!idToken) {
          throw new Error("Could not retrieve Google ID Token. Please configure google-services.json file.");
        }
        const credential = GoogleAuthProvider.credential(idToken);
        await signInWithCredential(auth, credential);
      }
    } catch (error) {
      console.log("Google Sign-In Error:", error);
      // Suppress showing raw cancellation message to avoid cluttering the screen
      if (error.message && !error.message.includes("DEVELOPER_ERROR") && !error.message.includes("cancel")) {
        showAlert("Google Sign-In Error", error.message);
      } else if (error.message && error.message.includes("DEVELOPER_ERROR")) {
        showAlert("Config Error", "Developer Error: Please verify that you have added your debug SHA-1 fingerprint and configured Google Sign-in in the Firebase Console.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0A2214" />
      <LinearGradient
        colors={['#0A2E1A', '#0D3B1E', '#081510']}
        style={StyleSheet.absoluteFillObject}
      />
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <Image 
            source={require('../assets/icon.png')} 
            style={styles.logoImage}
            resizeMode="cover"
          />
        </View>

        <Text style={styles.title}>Kisan App</Text>
        <Text style={styles.subtitle}>{isSignUp ? "Create New Account" : "Welcome Back"}</Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>Username or Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter username or email"
            placeholderTextColor="#7f9f8c"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter password"
              placeholderTextColor="#7f9f8c"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity 
              style={styles.eyeIcon} 
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons 
                name={showPassword ? "eye-off" : "eye"} 
                size={20} 
                color="#7f9f8c" 
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.button} 
            onPress={handleAuth} 
            disabled={loading || googleLoading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{isSignUp ? "Sign Up" : "Login"}</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity 
          style={[styles.googleButton, (loading || googleLoading) && { opacity: 0.6 }]} 
          onPress={handleGoogleSignIn} 
          disabled={loading || googleLoading}
        >
          {googleLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <FontAwesome name="google" size={20} color="#fff" style={styles.googleIcon} />
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => setIsSignUp(!isSignUp)} 
          style={styles.switchContainer}
        >
          <Text style={styles.switchText}>
            {isSignUp ? "Already have an account? Login" : "Don't have an account? Sign Up"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#081510' },
  scrollContent: { 
    flexGrow: 1, 
    justifyContent: 'center', 
    paddingHorizontal: 24, 
    paddingTop: 40,
    paddingBottom: 100
  },
  logoContainer: {
    alignSelf: 'center',
    width: 100,
    height: 100,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#4CAF50', textAlign: 'center', marginBottom: 28, fontWeight: '500' },
  formCard: {
    backgroundColor: 'rgba(17, 56, 32, 0.25)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  label: { color: '#8db79f', fontSize: 13, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { 
    backgroundColor: 'rgba(8, 21, 16, 0.8)', 
    color: '#fff', 
    paddingHorizontal: 16,
    paddingVertical: 14, 
    borderRadius: 8, 
    marginBottom: 18, 
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.1)'
  },
  passwordContainer: { 
    flexDirection: 'row', 
    backgroundColor: 'rgba(8, 21, 16, 0.8)', 
    borderRadius: 8, 
    marginBottom: 18, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.1)',
    height: 52
  },
  passwordInput: { 
    flex: 1, 
    color: '#fff', 
    paddingHorizontal: 16, 
    height: '100%', 
    fontSize: 16 
  },
  eyeIcon: { paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center', height: '100%' },
  button: { backgroundColor: '#4CAF50', paddingVertical: 15, borderRadius: 8, alignItems: 'center', marginTop: 6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(76, 175, 80, 0.2)' },
  dividerText: { color: '#8db79f', paddingHorizontal: 12, fontSize: 12, fontWeight: '600' },
  googleButton: { 
    flexDirection: 'row', 
    backgroundColor: '#0D3B1E', 
    paddingVertical: 15, 
    borderRadius: 8, 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderWidth: 1, 
    borderColor: 'rgba(76, 175, 80, 0.3)', 
    height: 52 
  },
  googleIcon: { marginRight: 12 },
  googleButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  switchContainer: { marginTop: 24, alignItems: 'center' },
  switchText: { color: '#4CAF50', fontSize: 14, fontWeight: '500' }
});
