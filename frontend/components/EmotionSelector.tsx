import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Colors } from '../constants/Colors';
import { useUserStore } from '../store/userStore';
import { Smile, Zap, Heart, Brain, CloudRain } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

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
                isSelected && { transform: [{ scale: 1.1 }] }
              ]}
              onPress={() => setEmotion(item.id as any)}
            >
              <LinearGradient
                colors={isSelected ? [item.color, item.color + '99'] : [theme.card, theme.card]}
                style={[
                    styles.iconContainer,
                    isSelected && {
                        shadowColor: item.color,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.5,
                        shadowRadius: 8,
                        elevation: 8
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
    padding: 5,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    // Default Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  label: {
    fontSize: 12,
  }
});
