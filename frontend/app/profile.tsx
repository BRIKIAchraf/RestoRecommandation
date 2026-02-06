import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { useUserStore } from '../store/userStore';
import { Colors } from '../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LogOut, ChevronRight, ChefHat } from 'lucide-react-native';

export default function ProfileScreen() {
  const { themeMode, user, logout, setThemeMode } = useUserStore();
  const theme = Colors[themeMode];
  const router = useRouter();

  const handleLogout = async () => {
      await logout();
      router.replace('/auth');
  };

  const toggleTheme = () => {
      setThemeMode(themeMode === 'light' ? 'dark' : 'light');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
          <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.full_name?.charAt(0) || 'U'}</Text>
          </View>
          <Text style={[styles.name, { color: theme.text }]}>{user?.full_name || 'User Name'}</Text>
          <Text style={styles.email}>{user?.email || 'user@example.com'}</Text>
      </View>

      <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Settings</Text>
          
          <View style={[styles.row, { backgroundColor: theme.card }]}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Dark Mode</Text>
              <Switch value={themeMode === 'dark'} onValueChange={toggleTheme} />
          </View>
      </View>

      <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Professional</Text>
          
          <TouchableOpacity 
            style={[styles.row, { backgroundColor: theme.card }]}
            onPress={() => router.push('/pro/dashboard')}
          >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <ChefHat size={20} color={Colors.emotions.focus} style={{ marginRight: 10 }} />
                  <Text style={[styles.rowLabel, { color: theme.text }]}>Ghost Kitchen Dashboard</Text>
              </View>
              <ChevronRight size={20} color="#94A3B8" />
          </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#FF4D6D" />
          <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { alignItems: 'center', marginBottom: 30, marginTop: 10 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.light.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: 'bold' },
  name: { fontSize: 24, fontWeight: 'bold' },
  email: { color: '#94A3B8', fontSize: 16 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 8 },
  rowLabel: { fontSize: 16 },
  logoutButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  logoutText: { color: '#FF4D6D', fontSize: 16, fontWeight: 'bold', marginLeft: 8 }
});
