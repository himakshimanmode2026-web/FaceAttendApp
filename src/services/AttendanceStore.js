let AsyncStorage;
try {
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (e) {
  AsyncStorage = null;
}

const ATTENDANCE_KEY = '@attendance_logs';
// Fallback in-memory storage if AsyncStorage is missing
let memoryLogs = [];

export const AttendanceStore = {
  getLogs: async () => {
    try {
      if (AsyncStorage) {
        const jsonValue = await AsyncStorage.getItem(ATTENDANCE_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
      }
      return memoryLogs;
    } catch (e) {
      console.error('Error fetching logs', e);
      return memoryLogs;
    }
  },

  addLog: async (log) => {
    try {
      if (AsyncStorage) {
        const existingLogs = await AttendanceStore.getLogs();
        const newLogs = [log, ...existingLogs];
        await AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(newLogs));
      } else {
        memoryLogs = [log, ...memoryLogs];
      }
      return true;
    } catch (e) {
      console.error('Error saving log', e);
      return false;
    }
  },

  clearLogs: async () => {
    try {
      if (AsyncStorage) {
        await AsyncStorage.removeItem(ATTENDANCE_KEY);
      }
      memoryLogs = [];
      return true;
    } catch (e) {
      return false;
    }
  }
};