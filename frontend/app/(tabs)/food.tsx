import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { mockDishes } from '../../data/mockFood';
import { DishCard } from '../../components/DishCard';
import { Search, Filter } from 'lucide-react-native';

const CATEGORIES = ['All', 'Healthy', 'Vegan', 'Comfort', 'Asian', 'Fast Food'];

export default function FoodScreen() {
  const { themeMode, currentEmotion } = useUserStore();
  const theme = Colors[themeMode];
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Filter logic based on emotion and category
  const filteredDishes = mockDishes.filter(dish => {
    const categoryMatch = selectedCategory === 'All' || dish.tags.some(tag => 
        // Simple mapping for demo purposes
        selectedCategory === 'Healthy' ? dish.tags.includes('Healthy') :
        selectedCategory === 'Vegan' ? dish.tags.includes('Vegan') :
        selectedCategory === 'Comfort' ? dish.tags.includes('Comfort') || dish.tags.includes('Indulgence') :
        true
    );
    
    // Optional: Filter by emotion if one is selected, but maybe show recommended first instead of hiding others
    // For now, let's just filter by category
    return categoryMatch;
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      
      {/* Header */}
      <View style={styles.header}>
        <View>
            <Text style={[styles.title, { color: theme.text }]}>Food & Mood</Text>
            <Text style={styles.subtitle}>
                {currentEmotion ? `Recommended for ${currentEmotion} mood` : 'What are you craving?'}
            </Text>
        </View>
        <TouchableOpacity style={[styles.iconButton, { backgroundColor: theme.card }]}>
            <Search size={20} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesContent}>
            {CATEGORIES.map((cat) => (
                <TouchableOpacity 
                    key={cat} 
                    style={[
                        styles.categoryPill, 
                        selectedCategory === cat ? { backgroundColor: Colors.secondary } : { backgroundColor: theme.card }
                    ]}
                    onPress={() => setSelectedCategory(cat)}
                >
                    <Text style={[
                        styles.categoryText, 
                        selectedCategory === cat ? { color: '#FFF' } : { color: theme.text }
                    ]}>{cat}</Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
      </View>

      {/* List */}
      <FlatList
        data={filteredDishes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
            <DishCard dish={item} onPress={() => {}} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 4,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesContainer: {
    marginVertical: 16,
  },
  categoriesContent: {
    paddingHorizontal: 20,
  },
  categoryPill: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100, // For tab bar
  }
});
