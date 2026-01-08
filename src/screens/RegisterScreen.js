import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Text, TextInput, Button, Avatar, Surface, IconButton } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DataStore } from '../services/DataStore';

const RegisterScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    department: '',
    empId: '',
    avatar: 'https://i.pravatar.cc/150',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const { name, email, phone, role, password } = formData;
    if (!name || !email || !phone || !role || !password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await DataStore.signup(formData);
      Alert.alert('Success', 'Account created successfully!', [
        { text: 'Login Now', onPress: () => navigation.replace('Login') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <IconButton icon="arrow-left" size={24} onPress={() => navigation.goBack()} />
          <Text variant="headlineMedium" style={styles.title}>Create Account</Text>
        </View>

        <View style={styles.avatarContainer}>
          <TouchableOpacity onPress={() => {/* Image Picker Logic */}}>
            <Avatar.Image size={100} source={{ uri: formData.avatar }} />
            <View style={styles.avatarBadge}>
              <MaterialCommunityIcons name="camera" size={16} color="white" />
            </View>
          </TouchableOpacity>
          <Text variant="bodySmall" style={{marginTop: 10, color: '#757575'}}>Add Profile Photo</Text>
        </View>

        <Surface style={styles.formSurface} elevation={1}>
          <TextInput
            label="Full Name *"
            value={formData.name}
            onChangeText={text => setFormData({...formData, name: text})}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Work Email *"
            value={formData.email}
            onChangeText={text => setFormData({...formData, email: text})}
            mode="outlined"
            style={styles.input}
            keyboardType="email-address"
          />
          <TextInput
            label="Employee ID"
            value={formData.empId}
            onChangeText={text => setFormData({...formData, empId: text})}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Profession / Role *"
            value={formData.role}
            onChangeText={text => setFormData({...formData, role: text})}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Department"
            value={formData.department}
            onChangeText={text => setFormData({...formData, department: text})}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Phone Number *"
            value={formData.phone}
            onChangeText={text => setFormData({...formData, phone: text})}
            mode="outlined"
            style={styles.input}
            keyboardType="phone-pad"
          />
          <TextInput
            label="Create Password *"
            value={formData.password}
            onChangeText={text => setFormData({...formData, password: text})}
            mode="outlined"
            style={styles.input}
            secureTextEntry
          />

          <Button 
            mode="contained" 
            onPress={handleRegister} 
            loading={loading}
            style={styles.registerBtn}
            contentStyle={{height: 50}}
          >
            Register Now
          </Button>
        </Surface>

        <View style={styles.footer}>
          <Text>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9ff' },
  scrollContent: { padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  title: { fontWeight: 'bold', color: '#1a1a1a', marginLeft: 10 },
  avatarContainer: { alignItems: 'center', marginBottom: 25 },
  avatarBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#6200ee', borderRadius: 15, width: 30, height: 30, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  formSurface: { padding: 20, borderRadius: 20, backgroundColor: '#fff' },
  input: { marginBottom: 15, backgroundColor: '#fff' },
  registerBtn: { marginTop: 10, borderRadius: 12, backgroundColor: '#6200ee' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25, marginBottom: 40 },
  loginLink: { color: '#6200ee', fontWeight: 'bold' }
});

export default RegisterScreen;