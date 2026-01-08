import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, StatusBar, TouchableOpacity, RefreshControl } from 'react-native';
import { Text, Card, Avatar, IconButton, Button, Surface } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DataStore } from '../services/DataStore';
import { useIsFocused } from '@react-navigation/native';

const HomeScreen = ({ navigation }) => {
  const isFocused = useIsFocused();
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [profile, setProfile] = useState({});
  const [todayLog, setTodayLog] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ checkIn: '--:--', checkOut: '--:--', status: 'Not Checked In' });

  useEffect(() => {
    const timer = setInterval(() => setCurrentDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused]);

  const loadData = async () => {
    const userProfile = await DataStore.getProfile();
    const logs = await DataStore.getAttendanceLogs();
    
    setProfile(userProfile);
    
    const today = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    const logToday = logs.find(l => l.date === today);
    
    if (logToday) {
      setTodayLog(logToday);
      setStats({
        checkIn: logToday.time,
        checkOut: logToday.checkOutTime || '--:--',
        status: logToday.remark || logToday.status
      });
    } else {
      setTodayLog(null);
      setStats({ checkIn: '--:--', checkOut: '--:--', status: 'Not Checked In' });
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        
        <View style={styles.header}>
          <View>
            <Text variant="displaySmall" style={styles.greeting}>Hello,</Text>
            <Text variant="headlineMedium" style={styles.userName}>{profile.name || 'User'}</Text>
            <Text variant="bodyMedium" style={styles.designation}>{profile.role || 'Employee'}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <Avatar.Image 
              size={60} 
              source={{ uri: profile.avatar || 'https://i.pravatar.cc/150' }} 
              style={styles.avatar}
            />
          </TouchableOpacity>
        </View>

        <Surface style={styles.dateTimeSurface} elevation={1}>
          <MaterialCommunityIcons name="calendar-clock" size={24} color="#6200ee" />
          <Text style={styles.dateTimeText}>
            {formatDate(currentDateTime)} | {formatTime(currentDateTime)}
          </Text>
        </Surface>

        <Card style={styles.mainCard}>
          <Card.Content style={styles.cardContent}>
            <View style={styles.iconBackground}>
              <MaterialCommunityIcons name="face-recognition" size={50} color="#6200ee" />
            </View>
            <Text variant="titleLarge" style={styles.cardTitle}>
              {todayLog?.remark === 'Checked Out' ? 'Work Completed' : todayLog ? 'Checked In' : 'Ready to Check-in?'}
            </Text>
            <Text variant="bodyMedium" style={styles.cardSubtitle}>
              Shift: 10:00 AM - 07:00 PM (Mon - Sat)
            </Text>
            <Button 
              mode="contained" 
              onPress={() => navigation.navigate('Attendance')}
              disabled={todayLog?.remark === 'Checked Out'}
              style={[styles.checkInBtn, todayLog?.remark === 'Checked Out' && {backgroundColor: '#ccc'}]}
              contentStyle={styles.checkInBtnContent}
            >
              {todayLog?.remark === 'Checked Out' ? 'Day Completed' : todayLog ? 'Scan Face to Check-out' : 'Scan Face to Check-in'}
            </Button>
          </Card.Content>
        </Card>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Card.Content>
              <Text variant="labelSmall" style={styles.statLabel}>CHECK IN</Text>
              <Text variant="titleMedium" style={styles.statValue}>{stats.checkIn}</Text>
              <Text variant="labelSmall" style={[styles.statStatus, stats.status === 'Late' && {color: '#F44336'}]}>
                {stats.status}
              </Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content>
              <Text variant="labelSmall" style={styles.statLabel}>CHECK OUT</Text>
              <Text variant="titleMedium" style={styles.statValue}>{stats.checkOut}</Text>
              <Text variant="labelSmall" style={styles.statStatus}>Target: 07:00 PM</Text>
            </Card.Content>
          </Card>
        </View>

        <Text variant="titleMedium" style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <QuickAction icon="history" label="History" onPress={() => navigation.navigate('History')} />
          <QuickAction icon="calendar-check" label="Leaves" onPress={() => navigation.navigate('LeaveRequest')} />
          <QuickAction icon="account-cog" label="Profile" onPress={() => navigation.navigate('Profile')} />
          <QuickAction icon="help-circle" label="Support" onPress={() => alert('Support available 10AM-7PM')} />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const QuickAction = ({ icon, label, onPress }) => (
  <TouchableOpacity style={styles.actionItemContainer} onPress={onPress}>
    <Surface style={styles.actionItem} elevation={1}>
      <IconButton icon={icon} size={28} iconColor="#6200ee" />
      <Text variant="labelMedium">{label}</Text>
    </Surface>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9ff' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 10, marginBottom: 20 },
  greeting: { fontSize: 24, color: '#757575' },
  userName: { fontWeight: 'bold', color: '#1a1a1a' },
  designation: { color: '#9e9e9e', marginTop: 4 },
  avatar: { backgroundColor: '#e1e1e1' },
  dateTimeSurface: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, backgroundColor: '#fff', marginBottom: 25 },
  dateTimeText: { marginLeft: 10, color: '#616161', fontWeight: '500' },
  mainCard: { borderRadius: 24, backgroundColor: '#fff', marginBottom: 25, overflow: 'hidden' },
  cardContent: { alignItems: 'center', paddingVertical: 30 },
  iconBackground: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#f0eaff', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  cardTitle: { fontWeight: 'bold', color: '#1a1a1a' },
  cardSubtitle: { textAlign: 'center', color: '#757575', marginTop: 8, marginBottom: 25, paddingHorizontal: 20 },
  checkInBtn: { width: '90%', borderRadius: 14, backgroundColor: '#6200ee' },
  checkInBtnContent: { height: 56 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  statCard: { width: '47%', borderRadius: 16, backgroundColor: '#fff' },
  statLabel: { color: '#9e9e9e', fontWeight: 'bold', letterSpacing: 1 },
  statValue: { fontWeight: 'bold', color: '#1a1a1a', marginVertical: 4 },
  statStatus: { color: '#4CAF50', fontWeight: '600' },
  sectionTitle: { fontWeight: 'bold', marginBottom: 15, color: '#1a1a1a' },
  quickActionsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  actionItemContainer: { width: '23%', marginBottom: 10 },
  actionItem: { aspectRatio: 1, backgroundColor: '#fff', borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
});

export default HomeScreen;