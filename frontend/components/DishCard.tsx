import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Colors } from '../constants/Colors';
import { useUserStore } from '../store/userStore';
import { Star, Clock, Flame } from 'lucide-react-native';
import { Dish } from '../data/mockFood';

interface DishCardProps {
  dish: Dish;
  onPress: () => void;
}

export const DishCard = ({ dish, onPress }: DishCardProps) => {
  const { themeMode } = useUserStore();
  const theme = Colors[themeMode];

  return (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: theme.card }]} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Image 
        source={{ uri: dish.image }} 
        style={styles.image}
        contentFit="cover"
        transition={1000}
      />
      
      <View style={styles.content}>
        <View style={styles.header}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{dish.name}</Text>
            <View style={styles.rating}>
                <Star size={14} color={Colors.accent} fill={Colors.accent} />
                <Text style={[styles.ratingText, { color: theme.text }]}>{dish.rating}</Text>
            </View>
        </View>

        <Text style={[styles.restaurant, { color: theme.text }]}>{dish.restaurant}</Text>

        <View style={styles.footer}>
            <View style={styles.infoRow}>
                <Clock size={14} color="#94A3B8" />
                <Text style={styles.infoText}>{dish.time}</Text>
                
                <View style={styles.divider} />
                
                <Flame size={14} color={Colors.emotions.energy} />
                <Text style={styles.infoText}>{dish.calories} kcal</Text>
            </View>
            <Text style={[styles.price, { color: theme.text }]}>${dish.price}</Text>
        </View>

        <View style={styles.tags}>
            {dish.tags.slice(0, 3).map((tag, index) => (
                <View key={index} style={[styles.tag, { backgroundColor: theme.background }]}>
                    <Text style={[styles.tagText, { color: theme.text }]}>{tag}</Text>
                </View>
            ))}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  image: {
    width: '100%',
    height: 180,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 209, 102, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  restaurant: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
    color: '#94A3B8',
    marginLeft: 4,
  },
  divider: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.secondary,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
    marginTop: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
    opacity: 0.8,
  }
});
