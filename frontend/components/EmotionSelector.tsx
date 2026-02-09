import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Colors } from '../constants/Colors';
import { useUserStore } from '../store/userStore';
import { Smile, Zap, Heart, Brain, CloudRain } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const emotions = [
  { id: 'calm', label: 'Calm', icon: Smile, color: '#4D96FF' },
  { id: 'energy', label: 'Energy', icon: Zap, color: '#FFD166' },
  { id: 'love', label: 'Love', icon: Heart, color: '#FF4D6D' },
  { id: 'focus', label: 'Focus', icon: Brain, color: '#7B61FF' },
  { id: 'sadness', label: 'Sadness', icon: CloudRain, color: '#A0A4AB' },
];

export const EmotionSelector = () => {
  const { currentEmotion, setEmotion } = useUserStore();

  const handleSelect = (id: string) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setEmotion(id as any);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>How are you feeling?</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {emotions.map((item) => {
          const isSelected = currentEmotion === item.id;
          const Icon = item.icon;
          
          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.emotionItem,
                isSelected && { transform: [{ scale: 1.1 }] }
              ]}
              onPress={() => handleSelect(item.id)}
            >
              <LinearGradient
                colors={isSelected ? [item.color, item.color] : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
                style={[
                    styles.iconContainer,
                    isSelected && {
                        shadowColor: item.color,
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.5,
                        shadowRadius: 12,
                        elevation: 10
                    }
                ]}
              >
                <Icon 
                  size={24} 
                  color={isSelected ? '#FFF' : item.color} 
                />
              </LinearGradient>
              <Text style={[
                styles.label,
                { color: isSelected ? '#FFF' : 'rgba(255,255,255,0.6)', fontWeight: isSelected ? '700' : '400' }
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingHorizontal: 15,
  },
  emotionItem: {
    alignItems: 'center',
    marginHorizontal: 10,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  label: {
    fontSize: 12,
  }
});
