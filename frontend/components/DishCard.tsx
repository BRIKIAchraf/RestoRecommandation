import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Colors } from '../constants/Colors';
import { useUserStore } from '../store/userStore';
import { Star, Clock, Flame } from 'lucide-react-native';
import { Dish } from '../data/mockFood';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

interface DishCardProps {
  dish: Dish;
  onPress: () => void;
}

export const DishCard = ({ dish, onPress }: DishCardProps) => {
  const { themeMode } = useUserStore();
  const theme = Colors[themeMode];

  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <Image 
            source={{ uri: dish.image }} 
            style={styles.image}
            contentFit="cover"
            transition={1000}
        />
        
        {/* Gradient Overlay on Image for text readability */}
        <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.imageOverlay}
        />

        <View style={styles.imageContent}>
            <View style={styles.ratingBadge}>
                <Star size={12} color="#FFD166" fill="#FFD166" />
                <Text style={styles.ratingText}>{dish.rating}</Text>
            </View>
        </View>
        
        <View style={styles.content}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{dish.name}</Text>
            <Text style={styles.restaurant}>{dish.restaurant}</Text>

            <View style={styles.footer}>
                <View style={styles.infoRow}>
                    <Clock size={14} color="#94A3B8" />
                    <Text style={styles.infoText}>{dish.time}</Text>
                    
                    <View style={styles.divider} />
                    
                    <Flame size={14} color={Colors.emotions.energy} />
                    <Text style={styles.infoText}>{dish.calories} kcal</Text>
                </View>
                <Text style={styles.price}>${dish.price}</Text>
            </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
      marginBottom: 20,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
  },
  card: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
  },
  imageOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 200,
  },
  imageContent: {
      position: 'absolute',
      top: 16,
      right: 16,
  },
  ratingBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(0,0,0,0.6)',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.1)'
  },
  ratingText: {
      color: '#FFF',
      fontSize: 12,
      fontWeight: 'bold',
      marginLeft: 4,
  },
  content: {
    padding: 16,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  restaurant: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.secondary,
  }
});
