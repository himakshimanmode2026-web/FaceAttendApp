import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, Alert, TouchableOpacity } from 'react-native';
import { Text, TextInput, Button, IconButton, Surface, SegmentedButtons, Divider, Card, Chip, Portal, Modal } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DataStore } from '../services/DataStore';

const LeaveRequestScreen = ({ navigation }) => {
  const [leaves, setLeaves] = useState([]);
  const [balances, setBalances] = useState({ earned: 0, sick: 0, casual: 0 });
  const [leaveType, setLeaveType] = useState('casual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingLeaveId, setEditingLeaveId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const leaveData = await DataStore.getLeaves();
    const balanceData = await DataStore.getLeaveBalances();
    setLeaves(leaveData);
    setBalances(balanceData);
  };

  const resetForm = () => {
    setReason('');
    setLeaveType('casual');
    setStartDate('');
    setEndDate('');
    setEditingLeaveId(null);
  };

  const handleSubmit = async () => {
    if (!reason || !startDate || !endDate) {
      Alert.alert('Error', 'Please fill in all fields (Start Date, End Date, Reason)');
      return;
    }

    setLoading(true);
    const leaveData = { type: leaveType, startDate, endDate, reason };

    if (editingLeaveId) {
      await DataStore.updateLeave(editingLeaveId, leaveData);
    } else {
      await DataStore.addLeave(leaveData);
    }

    await loadData();
    setLoading(false);
    setIsModalVisible(false);
    resetForm();
    Alert.alert('Success', `Leave request ${editingLeaveId ? 'updated' : 'submitted'}!`);
  };

  const handleEdit = (item) => {
    setEditingLeaveId(item.id);
    setLeaveType(item.type);
    setStartDate(item.startDate);
    setEndDate(item.endDate);
    setReason(item.reason);
    setIsModalVisible(true);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Leave', 'Are you sure you want to delete this request?', [
      { text: 'Cancel' },
      { text: 'Delete', onPress: async () => {
          await DataStore.deleteLeave(id);
          loadData();
      }, style: 'destructive' }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" size={24} onPress={() => navigation.goBack()} />
        <Text variant="headlineSmall" style={styles.headerTitle}>Leave Management</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Surface style={styles.infoSurface} elevation={1}>
          <View style={styles.infoRow}>
            <BalanceItem label="EARNED" value={balances.earned} />
            <Divider style={styles.verticalDivider} />
            <BalanceItem label="SICK" value={balances.sick} />
            <Divider style={styles.verticalDivider} />
            <BalanceItem label="CASUAL" value={balances.casual} />
          </View>
        </Surface>

        <View style={styles.sectionHeader}>
            <Text variant="titleMedium" style={styles.sectionLabel}>My Leave Requests</Text>
            <Button mode="contained" icon="plus" onPress={() => { resetForm(); setIsModalVisible(true); }}>Apply</Button>
        </View>

        {leaves.map((item) => (
          <Card key={item.id} style={styles.leaveCard} elevation={1}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Chip icon="calendar-check" style={styles.typeChip}>{item.type.toUpperCase()}</Chip>
                <Text variant="labelMedium" style={{color: '#FF9800', fontWeight: 'bold'}}>{item.status}</Text>
              </View>
              
              <View style={styles.dateRowDisplay}>
                <MaterialCommunityIcons name="clock-outline" size={16} color="#6200ee" />
                <Text style={styles.dateTextDisplay}>{item.startDate} — {item.endDate}</Text>
              </View>

              <Text variant="bodyMedium" style={styles.reasonText}>Reason: {item.reason}</Text>
              
              <Divider style={{marginVertical: 10}} />
              
              <View style={styles.cardActions}>
                <Button icon="pencil" mode="text" onPress={() => handleEdit(item)}>Edit</Button>
                <Button icon="delete" mode="text" textColor="#F44336" onPress={() => handleDelete(item.id)}>Delete</Button>
              </View>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>

      <Portal>
        <Modal visible={isModalVisible} onDismiss={() => setIsModalVisible(false)} contentContainerStyle={styles.modalContent}>
          <Text variant="headlineSmall" style={styles.modalTitle}>{editingLeaveId ? 'Edit Leave' : 'New Leave Request'}</Text>
          <ScrollView>
            <Text style={styles.inputLabel}>Leave Type</Text>
            <SegmentedButtons
                value={leaveType}
                onValueChange={setLeaveType}
                buttons={[
                    { value: 'casual', label: 'Casual' },
                    { value: 'sick', label: 'Sick' },
                    { value: 'earned', label: 'Earned' },
                ]}
                style={{marginBottom: 10}}
            />

            <View style={styles.modalDateRow}>
                <View style={{flex: 1, marginRight: 5}}>
                    <Text style={styles.inputLabel}>Start Date</Text>
                    <TextInput 
                        mode="outlined" 
                        placeholder="DD/MM/YYYY" 
                        value={startDate} 
                        onChangeText={setStartDate}
                        dense 
                    />
                </View>
                <View style={{flex: 1, marginLeft: 5}}>
                    <Text style={styles.inputLabel}>End Date</Text>
                    <TextInput 
                        mode="outlined" 
                        placeholder="DD/MM/YYYY" 
                        value={endDate} 
                        onChangeText={setEndDate}
                        dense 
                    />
                </View>
            </View>

            <Text style={styles.inputLabel}>Reason</Text>
            <TextInput
                mode="outlined"
                placeholder="Reason for leave"
                multiline
                numberOfLines={3}
                value={reason}
                onChangeText={setReason}
                style={{backgroundColor: '#fff'}}
            />

            <Button mode="contained" onPress={handleSubmit} loading={loading} style={styles.submitBtn}>
                {editingLeaveId ? 'Update' : 'Submit'}
            </Button>
          </ScrollView>
        </Modal>
      </Portal>
    </SafeAreaView>
  );
};

const BalanceItem = ({ label, value }) => (
  <View style={styles.infoItem}>
    <Text variant="labelSmall" style={styles.infoLabel}>{label}</Text>
    <Text variant="titleMedium" style={styles.infoValue}>{value} Days</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9ff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingVertical: 15, backgroundColor: '#fff' },
  headerTitle: { fontWeight: 'bold', color: '#1a1a1a' },
  scrollContent: { padding: 15 },
  infoSurface: { backgroundColor: '#fff', borderRadius: 16, paddingVertical: 15, marginBottom: 20 },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  infoItem: { flex: 1, alignItems: 'center' },
  infoLabel: { color: '#757575', fontWeight: 'bold', fontSize: 10 },
  infoValue: { color: '#6200ee', fontWeight: 'bold' },
  verticalDivider: { width: 1, height: '60%', backgroundColor: '#f0f0f0' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionLabel: { fontWeight: 'bold', color: '#333' },
  leaveCard: { marginBottom: 15, borderRadius: 16, backgroundColor: '#fff' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  typeChip: { height: 30, backgroundColor: '#f0eaff' },
  dateRowDisplay: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  dateTextDisplay: { marginLeft: 5, fontWeight: 'bold', color: '#333' },
  reasonText: { color: '#757575', marginTop: 5 },
  cardActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: 'white', padding: 20, margin: 20, borderRadius: 20 },
  modalTitle: { fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  inputLabel: { fontSize: 12, fontWeight: 'bold', color: '#757575', marginBottom: 5, marginTop: 10 },
  modalDateRow: { flexDirection: 'row', marginBottom: 10 },
  submitBtn: { marginTop: 20, borderRadius: 10, height: 45, justifyContent: 'center' }
});

export default LeaveRequestScreen;