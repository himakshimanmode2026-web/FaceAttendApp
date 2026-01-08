import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, Alert, TouchableOpacity } from 'react-native';
import { Text, Avatar, List, Divider, Button, Surface, IconButton, TextInput, HelperText } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { DataStore } from '../services/DataStore';

const ProfileScreen = ({ navigation }) => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const data = await DataStore.getProfile();
    setProfile(data);
    setEditData(data);
    setLoading(false);
  };

  const handleUpdateProfile = async () => {
    if (!editData.name || !editData.email || !editData.phone) {
      Alert.alert('Error', 'Please fill in all mandatory fields (Name, Email, Phone)');
      return;
    }
    
    await DataStore.updateProfile(editData);
    setProfile(editData);
    setIsEditing(false);
    Alert.alert('Success', 'Profile updated successfully');
  };

  const setOfficeToCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Location permission is required to set office location');
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    const settings = {
      officeLocation: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        radius: 100
      }
    };
    await DataStore.saveSettings(settings);
    Alert.alert('Success', 'Current location set as Office Location');
  };

  const handleLogout = async () => {
    await DataStore.logout();
    navigation.replace('Login');
  };

  if (loading) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" size={24} onPress={() => navigation.goBack()} />
        <Text variant="headlineSmall" style={styles.headerTitle}>My Profile</Text>
        <IconButton 
            icon={isEditing ? "close" : "pencil-outline"} 
            size={24} 
            onPress={() => setIsEditing(!isEditing)} 
        />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <TouchableOpacity disabled={!isEditing} onPress={() => {/* Here you could trigger an image picker */}}>
            <Avatar.Image size={100} source={{ uri: editData.avatar || 'https://i.pravatar.cc/150' }} style={styles.avatar} />
            {isEditing && (
              <View style={styles.avatarEditBadge}>
                <MaterialCommunityIcons name="camera" size={16} color="white" />
              </View>
            )}
          </TouchableOpacity>
          
          {isEditing ? (
            <View style={styles.editHeaderFields}>
              <TextInput
                label="Full Name"
                value={editData.name}
                onChangeText={text => setEditData({...editData, name: text})}
                style={styles.input}
                mode="outlined"
              />
              <TextInput
                label="Profession / Role"
                value={editData.role}
                onChangeText={text => setEditData({...editData, role: text})}
                style={styles.input}
                mode="outlined"
              />
              <TextInput
                label="Avatar URL"
                value={editData.avatar}
                onChangeText={text => setEditData({...editData, avatar: text})}
                style={styles.input}
                mode="outlined"
                placeholder="https://..."
              />
            </View>
          ) : (
            <>
              <Text variant="headlineSmall" style={styles.userName}>{profile.name}</Text>
              <Text variant="bodyMedium" style={styles.userRole}>{profile.role}</Text>
              <View style={styles.idBadge}>
                <Text style={styles.idText}>ID: {profile.empId}</Text>
              </View>
            </>
          )}
        </View>

        <Surface style={styles.officeSurface} elevation={1}>
           <MaterialCommunityIcons name="office-building-marker" size={24} color="#6200ee" />
           <View style={{flex: 1, marginLeft: 10}}>
              <Text variant="titleMedium">Office Settings</Text>
              <Text variant="bodySmall">Sync your current GPS as the office base</Text>
           </View>
           <Button mode="contained-tonal" onPress={setOfficeToCurrentLocation}>Set Now</Button>
        </Surface>

        <View style={styles.infoSection}>
          <Text variant="titleMedium" style={styles.sectionTitle}>Employee Information</Text>
          <Surface style={styles.listSurface} elevation={1}>
            <DetailItem 
                icon="card-account-details-outline" 
                label="Employee ID" 
                value={profile.empId} 
                isEditing={isEditing}
                onChange={text => setEditData({...editData, empId: text})}
            />
            <Divider />
            <DetailItem 
                icon="email-outline" 
                label="Work Email" 
                value={profile.email} 
                isEditing={isEditing}
                onChange={text => setEditData({...editData, email: text})}
            />
            <Divider />
            <DetailItem 
                icon="phone-outline" 
                label="Phone Number" 
                value={profile.phone} 
                isEditing={isEditing}
                onChange={text => setEditData({...editData, phone: text})}
            />
            <Divider />
            <DetailItem 
                icon="briefcase-outline" 
                label="Department" 
                value={profile.department} 
                isEditing={isEditing}
                onChange={text => setEditData({...editData, department: text})}
            />
          </Surface>
        </View>

        {isEditing && (
          <Button mode="contained" onPress={handleUpdateProfile} style={styles.saveBtn} contentStyle={{height: 50}}>
            Save Profile Changes
          </Button>
        )}

        <Button 
          mode="outlined" 
          onPress={handleLogout} 
          style={styles.logoutBtn} 
          textColor="#F44336" 
          icon="logout"
        >
          Log Out
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

const DetailItem = ({ icon, label, value, isEditing, onChange }) => (
  <View style={styles.detailRow}>
    <MaterialCommunityIcons name={icon} size={24} color="#757575" />
    <View style={{flex: 1, marginLeft: 15}}>
      <Text variant="labelSmall" style={{color: '#9e9e9e', fontWeight: 'bold'}}>{label.toUpperCase()}</Text>
      {isEditing ? (
        <TextInput 
            dense 
            value={value} 
            onChangeText={onChange} 
            style={styles.detailInput}
            mode="flat"
            activeUnderlineColor="#6200ee"
        />
      ) : (
        <Text variant="bodyLarge" style={{color: '#333'}}>{value || 'Not Set'}</Text>
      )}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9ff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingVertical: 15, backgroundColor: '#fff' },
  headerTitle: { fontWeight: 'bold', color: '#1a1a1a' },
  scrollContent: { padding: 20 },
  profileHeader: { alignItems: 'center', marginBottom: 25 },
  avatar: { marginBottom: 15, borderWidth: 3, borderColor: '#fff' },
  avatarEditBadge: { position: 'absolute', bottom: 15, right: 0, backgroundColor: '#6200ee', borderRadius: 15, width: 30, height: 30, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  editHeaderFields: { width: '100%', paddingHorizontal: 10 },
  input: { marginBottom: 10, backgroundColor: '#fff' },
  userName: { fontWeight: 'bold', color: '#1a1a1a' },
  userRole: { color: '#757575', marginBottom: 8 },
  idBadge: { backgroundColor: '#f0eaff', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  idText: { color: '#6200ee', fontWeight: 'bold', fontSize: 12 },
  officeSurface: { flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 16, backgroundColor: '#fff', marginBottom: 25 },
  infoSection: { marginBottom: 25 },
  sectionTitle: { fontWeight: 'bold', marginBottom: 12, marginLeft: 5, color: '#1a1a1a' },
  listSurface: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', paddingHorizontal: 15, paddingVertical: 5 },
  detailRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  detailInput: { backgroundColor: 'transparent', height: 40, paddingHorizontal: 0 },
  saveBtn: { borderRadius: 12, marginBottom: 15, backgroundColor: '#6200ee' },
  logoutBtn: { borderRadius: 12, borderColor: '#F44336', borderAppearance: 'outline', marginBottom: 30 }
});

export default ProfileScreen;