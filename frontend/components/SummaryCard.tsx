import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../constants/Colors';
import { useUserStore } from '../store/userStore';
import { LucideIcon } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface SummaryCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  color: string;
  onPress?: () => void;
}

export const SummaryCard = ({ title, value, subtitle, icon: Icon, color, onPress }: SummaryCardProps) => {
  const { themeMode } = useUserStore();
  const theme = Colors[themeMode];

  return (
    <TouchableOpacity 
      style={styles.cardContainer}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <LinearGradient
          colors={themeMode === 'dark' ? ['#1E293B', '#0F172A'] : ['#FFFFFF', '#F1F5F9']}
          style={styles.cardGradient}
      >
          <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
            <Icon size={24} color={color} />
          </View>
          <View style={styles.content}>
            <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
            <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 12,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardGradient: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    color: '#3ED598',
    marginTop: 2,
  }
});
