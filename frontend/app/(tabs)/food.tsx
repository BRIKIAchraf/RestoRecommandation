import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getFoodRecommendations } from '../../services/api';
import { DishCard } from '../../components/DishCard';
import { Search } from 'lucide-react-native';

const CATEGORIES = ['All', 'Healthy', 'Vegan', 'Comfort', 'Asian', 'Fast Food'];

export default function FoodScreen() {
  const { themeMode, currentEmotion } = useUserStore();
  const theme = Colors[themeMode];
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dishes, setDishes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRecommendations();
  }, [currentEmotion]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
        const data = await getFoodRecommendations(currentEmotion);
        setDishes(data);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  // Filter logic based on category (frontend side for now)
  const filteredDishes = dishes.filter(dish => {
    const categoryMatch = selectedCategory === 'All' || dish.tags.some((tag: string) => 
        selectedCategory === 'Healthy' ? tag === 'Healthy' :
        selectedCategory === 'Vegan' ? tag === 'Vegan' :
        selectedCategory === 'Comfort' ? tag === 'Comfort' || tag === 'Indulgence' :
        true // Simplified mapping
    );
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
      {loading ? (
          <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.secondary} />
          </View>
      ) : (
          <FlatList
            data={filteredDishes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
                <DishCard dish={item} onPress={() => {}} />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
                <View style={styles.emptyContainer}>
                    <Text style={{ color: theme.text }}>No recommendations found.</Text>
                </View>
            }
          />
      )}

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
  },
  loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
  },
  emptyContainer: {
      alignItems: 'center',
      marginTop: 40,
  }
});
