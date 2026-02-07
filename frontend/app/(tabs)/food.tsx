import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getFoodRecommendations, orders } from '../../services/api';
import { DishCard } from '../../components/DishCard';
import { Search, ShoppingBag, X, Check } from 'lucide-react-native';

export default function FoodScreen() {
  const { themeMode, currentEmotion, addToCart, cart, clearCart } = useUserStore();
  const theme = Colors[themeMode];
  const [dishes, setDishes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);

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

  const handleAddToCart = (dish: any) => {
      if (!dish.restaurant_id) {
          Alert.alert("Notice", "This is a mock item and cannot be ordered.");
          return;
      }
      addToCart(dish);
      Alert.alert("Added", `${dish.name} added to cart`);
  };

  const placeOrder = async () => {
      if (cart.length === 0) return;
      setOrderLoading(true);
      try {
          // Group by kitchen
          const kitchenId = cart[0].kitchen_id; // MVP: Assume single kitchen order for now or take first
          const items = cart.map(i => ({
              menu_item_id: i.id,
              name: i.name,
              price: i.price,
              quantity: i.quantity
          }));
          
          await orders.create({ kitchen_id: kitchenId, items });
          Alert.alert("Success", "Order placed successfully!");
          clearCart();
          setShowCart(false);
      } catch (e) {
          Alert.alert("Error", "Failed to place order");
      } finally {
          setOrderLoading(false);
      }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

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
        <TouchableOpacity 
            style={[styles.iconButton, { backgroundColor: theme.card }]}
            onPress={() => setShowCart(true)}
        >
            <ShoppingBag size={20} color={theme.text} />
            {cart.length > 0 && <View style={styles.badge} />}
        </TouchableOpacity>
      </View>

      {/* List */}
      {loading ? (
          <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.secondary} />
          </View>
      ) : (
          <FlatList
            data={dishes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
                <DishCard dish={item} onPress={() => handleAddToCart(item)} />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
      )}

      {/* Cart Modal */}
      <Modal visible={showCart} animationType="slide" presentationStyle="pageSheet">
          <View style={[styles.modalContainer, { backgroundColor: theme.background }]}>
              <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>Your Order</Text>
                  <TouchableOpacity onPress={() => setShowCart(false)}>
                      <X size={24} color={theme.text} />
                  </TouchableOpacity>
              </View>
              
              <ScrollView contentContainerStyle={{ padding: 20 }}>
                  {cart.length === 0 ? (
                      <Text style={{ color: theme.text, textAlign: 'center', marginTop: 20 }}>Cart is empty</Text>
                  ) : (
                      cart.map(item => (
                          <View key={item.id} style={[styles.cartItem, { borderBottomColor: theme.border }]}>
                              <View>
                                  <Text style={[styles.itemName, { color: theme.text }]}>{item.name}</Text>
                                  <Text style={{ color: '#94A3B8' }}>Qty: {item.quantity}</Text>
                              </View>
                              <Text style={[styles.itemPrice, { color: theme.text }]}>${(item.price * item.quantity).toFixed(2)}</Text>
                          </View>
                      ))
                  )}
              </ScrollView>

              <View style={[styles.cartFooter, { backgroundColor: theme.card }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
                      <Text style={[styles.totalText, { color: theme.text }]}>Total</Text>
                      <Text style={[styles.totalAmount, { color: theme.text }]}>${cartTotal.toFixed(2)}</Text>
                  </View>
                  <TouchableOpacity 
                    style={[styles.checkoutButton, cart.length === 0 && { opacity: 0.5 }]} 
                    onPress={placeOrder}
                    disabled={cart.length === 0 || orderLoading}
                  >
                      {orderLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.checkoutText}>Place Order</Text>}
                  </TouchableOpacity>
              </View>
          </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  title: { fontSize: 28, fontWeight: 'bold' },
  subtitle: { fontSize: 14, color: '#94A3B8', marginTop: 4 },
  iconButton: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  badge: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF4D6D' },
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalContainer: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  cartItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  itemName: { fontSize: 16, fontWeight: '600' },
  itemPrice: { fontSize: 16, fontWeight: 'bold' },
  cartFooter: { padding: 20, paddingBottom: 40 },
  totalText: { fontSize: 18 },
  totalAmount: { fontSize: 24, fontWeight: 'bold' },
  checkoutButton: { backgroundColor: Colors.secondary, padding: 16, borderRadius: 16, alignItems: 'center' },
  checkoutText: { color: '#FFF', fontWeight: 'bold', fontSize: 18 }
});
