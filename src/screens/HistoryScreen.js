import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, SafeAreaView, Alert } from 'react-native';
import { Text, Card, IconButton, Chip, ActivityIndicator, Button, Surface } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DataStore } from '../services/DataStore';

const HistoryScreen = ({ navigation }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    const data = await DataStore.getAttendanceLogs();
    setLogs(data);
    setLoading(false);
  };

  const exportToConsole = () => {
    // In a real app, you'd use react-native-html-to-pdf or similar
    const report = logs.map(l => 
      `${l.date} | In: ${l.time} | Out: ${l.checkOutTime} | Status: ${l.status}`
    ).join('\n');
    
    Alert.alert(
      'Export Ready', 
      'Attendance report has been generated. In a production build, this would save as a PDF file.',
      [{ text: 'View Summary', onPress: () => console.log(report) }, { text: 'OK' }]
    );
  };

  const renderItem = ({ item }) => (
    <Card style={styles.historyCard} elevation={1}>
      <Card.Content style={styles.cardContent}>
        <View style={styles.dateSection}>
          <Text variant="titleMedium" style={styles.dateText}>{item.date}</Text>
          <Chip 
            mode="flat" 
            style={[styles.statusChip, item.status === 'Late' ? styles.lateChip : styles.onTimeChip]}
            textStyle={styles.chipText}
          >
            {item.status}
          </Chip>
        </View>
        
        <View style={styles.detailsSection}>
          <View style={styles.timeInfo}>
            <MaterialCommunityIcons name="clock-in" size={20} color="#4CAF50" />
            <Text style={styles.timeLabel}>In: </Text>
            <Text style={styles.timeValue}>{item.time}</Text>
          </View>
          <View style={styles.timeInfo}>
            <MaterialCommunityIcons name="clock-out" size={20} color="#F44336" />
            <Text style={styles.timeLabel}>Out: </Text>
            <Text style={styles.timeValue}>{item.checkOutTime}</Text>
          </View>
        </View>

        <View style={styles.remarkSection}>
           <MaterialCommunityIcons name="information-outline" size={16} color="#6200ee" />
           <Text style={styles.remarkText}>Remark: {item.remark || 'N/A'}</Text>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" size={24} onPress={() => navigation.goBack()} />
        <Text variant="headlineSmall" style={styles.headerTitle}>Attendance History</Text>
        <IconButton icon="file-pdf-box" size={28} iconColor="#F44336" onPress={exportToConsole} />
      </View>

      <View style={styles.summaryBar}>
        <Surface style={styles.summaryItem} elevation={1}>
          <Text style={styles.summaryLabel}>Total Days</Text>
          <Text style={styles.summaryValue}>{logs.length}</Text>
        </Surface>
        <Surface style={styles.summaryItem} elevation={1}>
          <Text style={styles.summaryLabel}>On Time</Text>
          <Text style={[styles.summaryValue, {color: '#4CAF50'}]}>
            {logs.filter(l => l.status === 'On Time').length}
          </Text>
        </Surface>
      </View>

      {loading ? (
        <ActivityIndicator style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={logs}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{alignItems: 'center', marginTop: 100}}>
              <MaterialCommunityIcons name="clipboard-text-outline" size={80} color="#ccc" />
              <Text style={{color: '#999', marginTop: 10}}>No attendance records yet.</Text>
            </View>
          }
        />
      )}
      
      <Button 
        mode="outlined" 
        onPress={async () => {
          await DataStore.clearLogs && Alert.alert('Cleared', 'History deleted');
          loadLogs();
        }}
        style={styles.clearBtn}
      >
        Clear All History
      </Button>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9ff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingVertical: 15, backgroundColor: '#fff' },
  headerTitle: { fontWeight: 'bold', color: '#1a1a1a' },
  summaryBar: { flexDirection: 'row', padding: 15, justifyContent: 'space-between' },
  summaryItem: { width: '48%', backgroundColor: '#fff', padding: 15, borderRadius: 12, alignItems: 'center' },
  summaryLabel: { fontSize: 12, color: '#757575', fontWeight: 'bold' },
  summaryValue: { fontSize: 22, fontWeight: 'bold', marginTop: 5 },
  listContent: { padding: 16 },
  historyCard: { marginBottom: 16, borderRadius: 16, backgroundColor: '#fff' },
  cardContent: { padding: 12 },
  dateSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  dateText: { fontWeight: 'bold', color: '#333' },
  statusChip: { height: 28 },
  onTimeChip: { backgroundColor: '#e8f5e9' },
  lateChip: { backgroundColor: '#ffebee' },
  chipText: { fontSize: 12, fontWeight: 'bold' },
  detailsSection: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderColor: '#f0f0f0' },
  timeInfo: { flexDirection: 'row', alignItems: 'center' },
  timeLabel: { fontSize: 13, color: '#757575', marginLeft: 4 },
  timeValue: { fontSize: 13, fontWeight: '600', color: '#1a1a1a' },
  remarkSection: { flexDirection: 'row', alignItems: 'center', marginTop: 8, paddingLeft: 5 },
  remarkText: { fontSize: 12, color: '#6200ee', marginLeft: 5, fontStyle: 'italic' },
  clearBtn: { margin: 20, borderColor: '#ccc' }
});

export default HistoryScreen;