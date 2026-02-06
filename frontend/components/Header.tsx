import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Colors } from '../constants/Colors';
import { useUserStore } from '../store/userStore';
import { Bell, Settings } from 'lucide-react-native';

export const Header = () => {
  const { themeMode, name } = useUserStore();
  const theme = Colors[themeMode];

  return (
    <View style={styles.container}>
      <View>
        <Text style={[styles.greeting, { color: theme.text }]}>Good Morning,</Text>
        <Text style={[styles.name, { color: theme.text }]}>{name}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.button, { backgroundColor: theme.card }]}>
          <Bell size={20} color={theme.text} />
        </TouchableOpacity>
        {/* Placeholder for Profile/Settings */}
        <TouchableOpacity style={[styles.button, { backgroundColor: theme.card, marginLeft: 12 }]}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.emotions.focus }} />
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
    opacity: 0.7,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  actions: {
    flexDirection: 'row',
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  }
});
