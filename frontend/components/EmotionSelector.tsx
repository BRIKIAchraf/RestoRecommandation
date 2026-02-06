import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Colors } from '../constants/Colors';
import { useUserStore } from '../store/userStore';
import { Smile, Zap, Heart, Brain, CloudRain } from 'lucide-react-native';

const emotions = [
  { id: 'calm', label: 'Calm', icon: Smile, color: Colors.emotions.calm },
  { id: 'energy', label: 'Energy', icon: Zap, color: Colors.emotions.energy },
  { id: 'love', label: 'Love', icon: Heart, color: Colors.emotions.love },
  { id: 'focus', label: 'Focus', icon: Brain, color: Colors.emotions.focus },
  { id: 'sadness', label: 'Sadness', icon: CloudRain, color: Colors.emotions.sadness },
];

export const EmotionSelector = () => {
  const { currentEmotion, setEmotion, themeMode } = useUserStore();
  const theme = Colors[themeMode];

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>How are you feeling?</Text>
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
                isSelected && { backgroundColor: item.color, transform: [{ scale: 1.1 }] }
              ]}
              onPress={() => setEmotion(item.id as any)}
            >
              <View style={[
                styles.iconContainer,
                { backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : theme.card }
              ]}>
                <Icon 
                  size={24} 
                  color={isSelected ? '#FFF' : item.color} 
                />
              </View>
              <Text style={[
                styles.label,
                { color: isSelected ? item.color : theme.text, fontWeight: isSelected ? '700' : '400' }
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
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingHorizontal: 15,
  },
  emotionItem: {
    alignItems: 'center',
    marginHorizontal: 8,
    borderRadius: 20,
    padding: 10,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  label: {
    fontSize: 12,
  }
});
