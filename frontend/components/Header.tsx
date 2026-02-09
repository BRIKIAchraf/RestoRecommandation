import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useUserStore } from '../store/userStore';
import { Bell, User } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';

export const Header = () => {
  const { user } = useUserStore();
  const router = useRouter();

  const handleProfilePress = () => {
    router.push('/profile');
  };

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.greeting}>Good Morning,</Text>
        <Text style={styles.name}>{user?.full_name || 'Guest'}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.button}>
            <BlurView intensity={30} tint="dark" style={styles.glass}>
                <Bell size={20} color="#FFF" />
            </BlurView>
        </TouchableOpacity>
        <TouchableOpacity 
            style={[styles.button, { marginLeft: 12 }]}
            onPress={handleProfilePress}
        >
            <BlurView intensity={30} tint="dark" style={styles.glass}>
                <View style={styles.avatar}>
                    <User size={14} color="#FFF" />
                </View>
            </BlurView>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 10,
  },
  greeting: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  actions: {
    flexDirection: 'row',
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  glass: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.1)'
  },
  avatar: { 
      width: 28, 
      height: 28, 
      borderRadius: 14, 
      backgroundColor: '#7B61FF', 
      justifyContent: 'center', 
      alignItems: 'center' 
  }
});
