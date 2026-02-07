import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useUserStore } from '../store/userStore';
import { Colors } from '../constants/Colors';
import { auth } from '../services/api';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, User, ArrowRight, Briefcase } from 'lucide-react-native';

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'client' | 'business'>('client');
  const [loading, setLoading] = useState(false);
  const { setToken, loadUser } = useUserStore();
  const router = useRouter();

  const handleAuth = async () => {
    if (!email || !password || (!isLogin && !fullName)) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      let data;
      if (isLogin) {
        data = await auth.login(email, password);
      } else {
        data = await auth.register(email, fullName, password, role);
      }
      
      if (data.access_token) {
        await setToken(data.access_token);
        await loadUser();
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert('Authentication Failed', error.response?.data?.detail || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
            <Text style={styles.subtitle}>{isLogin ? 'Sign in to access your Human OS' : 'Start your journey with Vivora AI'}</Text>
          </View>

          <View style={styles.form}>
            {!isLogin && (
              <>
                  <View style={styles.inputContainer}>
                    <User color="#94A3B8" size={20} />
                    <TextInput
                      style={styles.input}
                      placeholder="Full Name"
                      placeholderTextColor="#94A3B8"
                      value={fullName}
                      onChangeText={setFullName}
                    />
                  </View>

                  {/* Role Selector */}
                  <View style={styles.roleContainer}>
                      <TouchableOpacity 
                        style={[styles.roleButton, role === 'client' && styles.roleButtonActive]} 
                        onPress={() => setRole('client')}
                      >
                          <User size={16} color={role === 'client' ? '#FFF' : '#94A3B8'} />
                          <Text style={[styles.roleText, role === 'client' && styles.roleTextActive]}>Personal</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.roleButton, role === 'business' && styles.roleButtonActive]} 
                        onPress={() => setRole('business')}
                      >
                          <Briefcase size={16} color={role === 'business' ? '#FFF' : '#94A3B8'} />
                          <Text style={[styles.roleText, role === 'business' && styles.roleTextActive]}>Business</Text>
                      </TouchableOpacity>
                  </View>
              </>
            )}

            <View style={styles.inputContainer}>
              <Mail color="#94A3B8" size={20} />
              <TextInput
                style={styles.input}
                placeholder="Email Address"
                placeholderTextColor="#94A3B8"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputContainer}>
              <Lock color="#94A3B8" size={20} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleAuth} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFF" /> : (
                <>
                  <Text style={styles.buttonText}>{isLogin ? 'Sign In' : 'Sign Up'}</Text>
                  <ArrowRight color="#FFF" size={20} style={{ marginLeft: 8 }} />
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>{isLogin ? "Don't have an account?" : "Already have an account?"}</Text>
            <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
              <Text style={styles.footerLink}>{isLogin ? 'Sign Up' : 'Sign In'}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { marginBottom: 40 },
  title: { fontSize: 32, fontWeight: 'bold', color: Colors.light.text, marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#94A3B8' },
  form: { marginBottom: 24 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  input: { flex: 1, marginLeft: 12, fontSize: 16, color: Colors.light.text },
  button: { backgroundColor: Colors.light.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 18, borderRadius: 16, marginTop: 8 },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerText: { color: '#94A3B8', marginRight: 4 },
  footerLink: { color: Colors.light.primary, fontWeight: 'bold' },
  roleContainer: { flexDirection: 'row', marginBottom: 16, backgroundColor: '#F1F5F9', padding: 4, borderRadius: 12 },
  roleButton: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 10, borderRadius: 10 },
  roleButtonActive: { backgroundColor: Colors.light.primary },
  roleText: { marginLeft: 6, fontWeight: '600', color: '#94A3B8' },
  roleTextActive: { color: '#FFF' }
});
