import React, { useState } from 'react';
import { View, StyleSheet, Image, Alert } from 'react-native';
import { Text, TextInput, Button, Surface } from 'react-native-paper';
import { DataStore } from '../services/DataStore';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setLoading(true);
    try {
      // For demo, any password works if email matches profile email
      // Default email: alex.j@techcorp.com
      const user = await DataStore.login(email, password);
      navigation.replace('Home');
    } catch (error) {
      Alert.alert('Login Failed', 'Invalid credentials. Use your profile email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Surface style={styles.logoSurface} elevation={4}>
           <Image 
             source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png' }} 
             style={styles.logo} 
           />
        </Surface>
        <Text variant="headlineMedium" style={styles.title}>FaceAttend Pro</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>Enterprise Attendance System</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          label="Work Email"
          value={email}
          onChangeText={setEmail}
          mode="outlined"
          style={styles.input}
          keyboardType="email-address"
          left={<TextInput.Icon icon="email" />}
        />
        <TextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          mode="outlined"
          style={styles.input}
          secureTextEntry
          left={<TextInput.Icon icon="lock" />}
        />
        <Button 
          mode="contained" 
          onPress={handleLogin} 
          loading={loading}
          style={styles.loginBtn}
          contentStyle={{ height: 50 }}
        >
          Login
        </Button>
        <Button mode="text" onPress={() => Alert.alert('Contact Admin', 'Please contact your HR department for account recovery.')}>
          Forgot Password?
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9ff', justifyContent: 'center', padding: 20 },
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  logoSurface: { padding: 10, borderRadius: 25, backgroundColor: '#fff', marginBottom: 15 },
  logo: { width: 80, height: 80 },
  title: { fontWeight: 'bold', color: '#6200ee' },
  subtitle: { color: '#757575' },
  form: { width: '100%' },
  input: { marginBottom: 15, backgroundColor: '#fff' },
  loginBtn: { marginTop: 10, borderRadius: 12, backgroundColor: '#6200ee' }
});

export default LoginScreen;