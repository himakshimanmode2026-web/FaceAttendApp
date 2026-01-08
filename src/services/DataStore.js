import AsyncStorage from '@react-native-async-storage/async-storage';

const ATTENDANCE_KEY = '@attendance_logs';
const LEAVE_KEY = '@leave_requests';
const PROFILE_KEY = '@user_profile';
const SETTINGS_KEY = '@app_settings';
const AUTH_KEY = '@auth_user';
const BALANCES_KEY = '@leave_balances';

export const DataStore = {
  // --- Authentication Logic ---
  login: async (email, password) => {
    const profile = await DataStore.getProfile();
    if (profile.email === email) {
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(profile));
      return profile;
    }
    throw new Error('Invalid credentials');
  },

  signup: async (userData) => {
    await DataStore.updateProfile(userData);
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(userData));
    return userData;
  },

  logout: async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
  },

  getAuthUser: async () => {
    const data = await AsyncStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  },

  // --- Attendance Logic ---
  getAttendanceLogs: async () => {
    const data = await AsyncStorage.getItem(ATTENDANCE_KEY);
    return data ? JSON.parse(data) : [];
  },

  addAttendanceLog: async (log) => {
    const logs = await DataStore.getAttendanceLogs();
    const updatedLogs = [log, ...logs];
    await AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(updatedLogs));
    return updatedLogs;
  },

  updateAttendanceLog: async (updatedLog) => {
    const logs = await DataStore.getAttendanceLogs();
    const index = logs.findIndex(l => l.id === updatedLog.id);
    if (index !== -1) {
      logs[index] = updatedLog;
      await AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(logs));
    }
    return logs;
  },

  clearLogs: async () => {
    await AsyncStorage.removeItem(ATTENDANCE_KEY);
    return true;
  },

  // --- Leave Logic ---
  getLeaves: async () => {
    const data = await AsyncStorage.getItem(LEAVE_KEY);
    return data ? JSON.parse(data) : [];
  },

  addLeave: async (leave) => {
    const leaves = await DataStore.getLeaves();
    const updated = [{ ...leave, id: Date.now().toString(), status: 'Pending' }, ...leaves];
    await AsyncStorage.setItem(LEAVE_KEY, JSON.stringify(updated));
    
    // Update balances
    const balances = await DataStore.getLeaveBalances();
    const type = leave.type.toLowerCase(); // earned, sick, casual
    if (balances[type] > 0) {
      balances[type] -= 1; // Assuming 1 day for now
      await DataStore.updateLeaveBalances(balances);
    }
    
    return updated;
  },

  updateLeave: async (id, updatedLeave) => {
    const leaves = await DataStore.getLeaves();
    const index = leaves.findIndex(l => l.id === id);
    if (index !== -1) {
      leaves[index] = { ...leaves[index], ...updatedLeave };
      await AsyncStorage.setItem(LEAVE_KEY, JSON.stringify(leaves));
    }
    return leaves;
  },

  deleteLeave: async (id) => {
    const leaves = await DataStore.getLeaves();
    const filtered = leaves.filter(l => l.id !== id);
    await AsyncStorage.setItem(LEAVE_KEY, JSON.stringify(filtered));
    return filtered;
  },

  getLeaveBalances: async () => {
    const data = await AsyncStorage.getItem(BALANCES_KEY);
    if (data) return JSON.parse(data);
    const defaults = { earned: 12, sick: 5, casual: 3 };
    await AsyncStorage.setItem(BALANCES_KEY, JSON.stringify(defaults));
    return defaults;
  },

  updateLeaveBalances: async (newBalances) => {
    await AsyncStorage.setItem(BALANCES_KEY, JSON.stringify(newBalances));
  },

  // --- Profile Logic ---
  getProfile: async () => {
    const data = await AsyncStorage.getItem(PROFILE_KEY);
    return data ? JSON.parse(data) : {
      name: 'Himakshi Manmode',
      role: 'Product Designer',
      empId: '123',
      email: 'himakshimanmode24@gmail.com',
      phone: '+1 234 567 890',
      department: 'Design & Innovation',
      avatar: 'https://i.pravatar.cc/150?u=alex'
    };
  },

  updateProfile: async (profile) => {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    const authUser = await DataStore.getAuthUser();
    if (authUser) {
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(profile));
    }
    return profile;
  },

  // --- Settings ---
  getSettings: async () => {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : {
      officeLocation: {
        latitude: 37.78825,
        longitude: -122.4324,
        radius: 100
      }
    };
  },

  saveSettings: async (settings) => {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return settings;
  }
};
