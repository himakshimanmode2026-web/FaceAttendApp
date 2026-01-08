import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Dimensions, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { IconButton, Button, ActivityIndicator, Surface } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DataStore } from '../services/DataStore';

const { width } = Dimensions.get('window');

export default function AttendanceScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [locationStatus, setLocationStatus] = useState('checking'); 
  const [officeSettings, setOfficeSettings] = useState(null);
  const [todayLog, setTodayLog] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
      
      const settings = await DataStore.getSettings();
      setOfficeSettings(settings.officeLocation);

      const logs = await DataStore.getAttendanceLogs();
      const today = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
      const logToday = logs.find(l => l.date === today);
      setTodayLog(logToday);

      if (status === 'granted') {
        checkGeofence(settings.officeLocation);
      }
    })();
  }, []);

  const checkGeofence = async (officeLoc) => {
    try {
      let location = await Location.getCurrentPositionAsync({});
      const distance = getDistance(
        location.coords.latitude,
        location.coords.longitude,
        officeLoc.latitude,
        officeLoc.longitude
      );
      setLocationStatus(distance <= officeLoc.radius ? 'in-range' : 'out-of-range');
    } catch (error) {
      setLocationStatus('error');
    }
  };

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; 
    const p = Math.PI / 180;
    const a = 0.5 - Math.cos((lat2 - lat1) * p) / 2 + 
              Math.cos(lat1 * p) * Math.cos(lat2 * p) * 
              (1 - Math.cos((lon2 - lon1) * p)) / 2;
    return R * 2 * Math.asin(Math.sqrt(a));
  };

  const markAttendance = async () => {
    if (locationStatus !== 'in-range') return;

    setIsVerifying(true);
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    if (!todayLog) {
      // CHECK IN LOGIC
      const hours = now.getHours();
      const status = (hours >= 10 && hours < 19) ? 'On Time' : (hours < 10 ? 'Early' : 'Late');

      const newLog = {
        id: Date.now().toString(),
        date: now.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
        time: currentTime,
        checkOutTime: '--:--',
        location: 'Office',
        status: status,
        remark: 'Checked In'
      };
      await DataStore.addAttendanceLog(newLog);
      finish('Checked In');
    } else {
      // CHECK OUT LOGIC
      const updatedLog = {
        ...todayLog,
        checkOutTime: currentTime,
        remark: 'Checked Out'
      };
      await DataStore.updateAttendanceLog(updatedLog);
      finish('Checked Out');
    }
  };

  const finish = (msg) => {
    setTimeout(() => {
      setIsVerifying(false);
      Alert.alert('Success', `Successfully ${msg}`, [
        { text: 'OK', onPress: () => navigation.navigate('Home') }
      ]);
    }, 1500);
  };

  if (!permission || locationPermission === null) return <ActivityIndicator />;

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing="front" onFacesDetected={() => setFaceDetected(true)}>
        <View style={styles.overlay}>
          <View style={styles.header}>
            <IconButton icon="arrow-left" iconColor="white" onPress={() => navigation.goBack()} />
            <Text style={styles.headerTitle}>{todayLog ? 'Face Check Out' : 'Face Check In'}</Text>
            <View style={{width: 40}} />
          </View>

          <View style={styles.badgeContainer}>
             <Surface style={[styles.badge, locationStatus === 'in-range' ? styles.badgeSuccess : styles.badgeError]} elevation={4}>
                <Text style={styles.badgeText}>{locationStatus === 'in-range' ? 'OFFICE REACHED' : 'OUTSIDE OFFICE'}</Text>
             </Surface>
          </View>

          <View style={styles.faceContainer}>
             <View style={[styles.faceFrame, { borderColor: locationStatus === 'in-range' ? '#4CAF50' : '#F44336' }]} />
          </View>

          <View style={styles.bottomContainer}>
            <Surface style={styles.instructionCard} elevation={2}>
               <Text style={styles.instructionTitle}>
                 {todayLog ? `Checked In at ${todayLog.time}` : 'Working Hours: 10 AM - 07 PM'}
               </Text>
               <Text style={styles.instructionSub}>Current Time: {new Date().toLocaleTimeString()}</Text>
            </Surface>
            <Button 
                mode="contained" 
                loading={isVerifying} 
                disabled={locationStatus !== 'in-range' || isVerifying}
                onPress={markAttendance}
                style={[styles.captureBtn, todayLog && {backgroundColor: '#f44336'}]}
            >
              {todayLog ? 'Confirm Check Out' : 'Confirm Check In'}
            </Button>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', justifyContent: 'space-between' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 50, paddingHorizontal: 15 },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  badgeContainer: { alignItems: 'center', marginTop: 10 },
  badge: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  badgeSuccess: { backgroundColor: '#4CAF50' },
  badgeError: { backgroundColor: '#F44336' },
  badgeText: { color: 'white', fontWeight: 'bold' },
  faceContainer: { alignItems: 'center', justifyContent: 'center' },
  faceFrame: { width: width * 0.7, height: width * 0.85, borderWidth: 3, borderRadius: 40, borderStyle: 'dashed' },
  bottomContainer: { padding: 25, paddingBottom: 50 },
  instructionCard: { backgroundColor: 'white', padding: 15, borderRadius: 15, marginBottom: 15, alignItems: 'center' },
  instructionTitle: { fontSize: 16, fontWeight: 'bold' },
  instructionSub: { fontSize: 12, color: '#757575' },
  captureBtn: { borderRadius: 15, backgroundColor: '#6200ee', height: 50, justifyContent: 'center' }
});