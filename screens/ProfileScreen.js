import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { auth, db } from '../firebaseConfig'; // Ensure 'db' is correctly exported from your config
import { signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function ProfileScreen({ navigation }) {
  // Input fields state hooks
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [age, setAge] = useState('');
  const [district, setDistrict] = useState('');
  const [stateName, setStateName] = useState('');
  const [acres, setAcres] = useState('');
  
  // Loading & interactive action indicators
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Fetch data out of Cloud Firestore upon mounting initialization
  useEffect(() => {
    const fetchFarmerProfile = async () => {
      try {
        const currentUser = auth.currentUser;
        if (currentUser) {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(userDocRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            setFullName(data.fullName || currentUser.displayName || '');
            setPhoneNumber(data.phoneNumber || '');
            setAge(data.age || '');
            setDistrict(data.district || '');
            setStateName(data.stateName || '');
            setAcres(data.acres || '');
          } else {
            setFullName(currentUser.displayName || '');
          }
        }
      } catch (error) {
        console.error("Error pulling Firestore snapshot: ", error);
        showAlert("Sync Error", "Could not load profile records from database server.");
      } finally {
        setLoading(false);
      }
    };

    fetchFarmerProfile();
  }, []);

  const showAlert = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // Resets local input tracking hooks before updating
  const handleClearProfileFields = () => {
    setFullName('');
    setPhoneNumber('');
    setAge('');
    setDistrict('');
    setStateName('');
    setAcres('');
    showAlert("Form Cleared", "The layout fields have been cleared. Enter new information and hit 'Update Profile'.");
  };

  // Safe merge write updating sequence tracking payload 
  const handleUpdateProfile = async () => {
    if (!fullName || !phoneNumber || !district || !stateName || !acres) {
      showAlert("Missing Information", "Please fill out all identification and regional farming locations.");
      return;
    }
    
    setUpdating(true);
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const userDocRef = doc(db, 'users', currentUser.uid);
        
        // Bundling all input fields into Firestore record payload safely
        await setDoc(userDocRef, {
          fullName,
          phoneNumber,
          age,
          district,
          stateName,
          acres,
          updatedAt: new Date().toISOString()
        }, { merge: true }); // Merge true prevents fields from getting deleted completely

        showAlert("Success", "Your profile details are securely saved into your account.");
      } else {
        showAlert("Auth Error", "No active session authentication found.");
      }
    } catch (error) {
      console.error("Firestore database write error tracing: ", error);
      showAlert("Error", "Could not synchronize variables onto cloud database collections.");
    } finally {
      setUpdating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out tracking crash: ", error);
      showAlert("Logout Error", "Unable to safely clear secure session tokens.");
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Fetching Records...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Decorative Header Card Banner Section */}
        <View style={styles.headerCard}>
          <View style={styles.avatarContainer}>
            <FontAwesome5 name="user-circle" size={72} color="#4CAF50" />
          </View>
          <Text style={styles.profileTitle}>{fullName || "Farmer Account"}</Text>
          <Text style={styles.profileSubtitle}>Verified Kisan Member</Text>
        </View>

        {/* Input Interactive Dashboard Section Form Wrap */}
        <View style={styles.formCard}>
          <Text style={styles.sectionLabel}>Personal Information</Text>
          
          {/* Row Input Block: Full Name */}
          <View style={styles.fieldRow}>
            <View style={styles.iconWrapper}>
              <Ionicons name="person" size={20} color="#4CAF50" />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput 
                style={styles.inputField}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Enter your full name"
                placeholderTextColor="#666"
              />
            </View>
          </View>

          {/* Row Input Block: Email Address (Read-only) */}
          <View style={[styles.fieldRow, styles.readOnlyRow]}>
            <View style={styles.iconWrapper}>
              <Ionicons name="mail" size={20} color="#4CAF50" />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput 
                style={[styles.inputField, styles.readOnlyField]}
                value={auth.currentUser?.email || ''}
                editable={false}
                placeholder="No email associated"
                placeholderTextColor="#666"
              />
            </View>
          </View>

          {/* Row Input Block: Phone Number */}
          <View style={styles.fieldRow}>
            <View style={styles.iconWrapper}>
              <Ionicons name="call" size={20} color="#4CAF50" />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Mobile Number</Text>
              <TextInput 
                style={styles.inputField}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="Enter 10-digit mobile number"
                placeholderTextColor="#666"
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Row Input Block: Age */}
          <View style={styles.fieldRow}>
            <View style={styles.iconWrapper}>
              <MaterialCommunityIcons name="calendar-clock" size={20} color="#4CAF50" />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Age</Text>
              <TextInput 
                style={styles.inputField}
                value={age}
                onChangeText={setAge}
                placeholder="Enter your age"
                placeholderTextColor="#666"
                keyboardType="numeric"
              />
            </View>
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 12 }]}>Farm & Location Details</Text>

          {/* Row Input Block: Number of Acres */}
          <View style={styles.fieldRow}>
            <View style={styles.iconWrapper}>
              <FontAwesome5 name="tractor" size={16} color="#4CAF50" />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Number of Acres</Text>
              <TextInput 
                style={styles.inputField}
                value={acres}
                onChangeText={setAcres}
                placeholder="Total land size (e.g., 5)"
                placeholderTextColor="#555"
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Row Input Block: District */}
          <View style={styles.fieldRow}>
            <View style={styles.iconWrapper}>
              <Ionicons name="map" size={20} color="#4CAF50" />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>District</Text>
              <TextInput 
                style={styles.inputField}
                value={district}
                onChangeText={setDistrict}
                placeholder="e.g., Dharwad / Haveri"
                placeholderTextColor="#555"
              />
            </View>
          </View>

          {/* Row Input Block: State */}
          <View style={styles.fieldRow}>
            <View style={styles.iconWrapper}>
              <Ionicons name="location" size={20} color="#4CAF50" />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>State</Text>
              <TextInput 
                style={styles.inputField}
                value={stateName}
                onChangeText={setStateName}
                placeholder="e.g., Karnataka"
                placeholderTextColor="#555"
              />
            </View>
          </View>
        </View>

        {/* Action Controls Container */}
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={[styles.saveButton, updating && styles.disabledButton]} 
            onPress={handleUpdateProfile}
            disabled={updating}
          >
            <Ionicons name="checkmark-circle" size={20} color="#fff" style={styles.btnIcon} />
            <Text style={styles.saveButtonText}>
              {updating ? "Saving Changes..." : "Update Profile"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.clearButton} 
            onPress={handleClearProfileFields}
          >
            <Ionicons name="refresh-circle" size={20} color="#FFA726" style={styles.btnIcon} />
            <Text style={styles.clearButtonText}>Clear Profile Fields</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.logoutButton} 
            onPress={handleLogout}
          >
            <Ionicons name="log-out" size={20} color="#FF5252" style={styles.btnIcon} />
            <Text style={styles.logoutButtonText}>Sign Out Session</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#081510',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#081510',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#4CAF50',
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  headerCard: {
    backgroundColor: '#0D261A',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#143D29',
    marginBottom: 20,
    marginTop: Platform.OS === 'ios' ? 10 : 25,
  },
  avatarContainer: {
    backgroundColor: '#113820',
    padding: 12,
    borderRadius: 100,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  profileTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4CAF50',
    letterSpacing: 0.5,
  },
  formCard: {
    backgroundColor: '#0D261A',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#143D29',
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4CAF50',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#113820',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#1a4d2e',
  },
  readOnlyRow: {
    backgroundColor: '#0A2215',
    borderColor: '#11301e',
    opacity: 0.8,
  },
  readOnlyField: {
    color: '#aaa',
  },
  iconWrapper: {
    width: 36,
    alignItems: 'flex-start',
  },
  inputContainer: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  inputField: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '500',
    padding: 0,
    height: 24,
  },
  actionContainer: {},
  saveButton: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    marginBottom: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  clearButton: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFA726',
    marginBottom: 12,
  },
  clearButtonText: {
    color: '#FFA726',
    fontSize: 15,
    fontWeight: '700',
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FF5252',
    borderStyle: 'dashed',
  },
  logoutButtonText: {
    color: '#FF5252',
    fontSize: 15,
    fontWeight: '700',
  },
  btnIcon: {
    marginRight: 8,
  }
});
