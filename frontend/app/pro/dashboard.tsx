import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput, ScrollView, Modal, SegmentedControlIOS } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { kitchen, orders } from '../../services/api';
import { Plus, Store, ArrowLeft, Utensils, ClipboardList } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function ProDashboard() {
  const { themeMode, user } = useUserStore();
  const theme = Colors[themeMode];
  const [kitchens, setKitchens] = useState<any[]>([]);
  const [incomingOrders, setIncomingOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'kitchens' | 'orders'>('kitchens');
  
  // Kitchen/Menu states
  const [showCreate, setShowCreate] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [selectedKitchen, setSelectedKitchen] = useState<any>(null);
  const [newKitchenName, setNewKitchenName] = useState('');
  const [newCuisine, setNewCuisine] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCalories, setItemCalories] = useState('');
  const [itemTag, setItemTag] = useState('');

  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const kData = await kitchen.getMyKitchens();
      setKitchens(kData);
      
      const oData = await orders.getBusinessOrders();
      setIncomingOrders(oData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const createKitchen = async () => {
      if (!newKitchenName || !newCuisine) {
          Alert.alert('Error', 'Please fill all fields');
          return;
      }
      try {
          await kitchen.create({ name: newKitchenName, cuisine_type: newCuisine });
          setNewKitchenName('');
          setNewCuisine('');
          setShowCreate(false);
          fetchData();
      } catch (e) {
          Alert.alert('Error', 'Failed to create kitchen.');
      }
  };

  const addMenuItem = async () => {
      if (!itemName || !itemPrice || !selectedKitchen) return;
      try {
          await kitchen.addMenuItem(selectedKitchen.id, {
              name: itemName,
              price: parseFloat(itemPrice),
              calories: parseInt(itemCalories) || 0,
              tags: itemTag ? [itemTag] : [],
              emotions: ['energy'] 
          });
          Alert.alert('Success', 'Item added!');
          setShowAddItem(false);
          setItemName('');
          setItemPrice('');
          fetchData();
      } catch (e) {
          Alert.alert('Error', 'Failed to add item');
      }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
      try {
          await orders.updateStatus(orderId, status);
          fetchData(); // Refresh list
      } catch (e) {
          console.error(e);
      }
  };

  const handleKitchenPress = (k: any) => {
      setSelectedKitchen(k);
      setShowAddItem(true);
  };

  if (user?.role !== 'business') {
      return (
          <SafeAreaView style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
              <Text style={{ color: theme.text, fontSize: 18, textAlign: 'center' }}>Access Restricted</Text>
              <Text style={{ color: '#94A3B8', textAlign: 'center', marginTop: 10 }}>Only Business accounts can access the Ghost Kitchen Dashboard.</Text>
              <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                  <Text style={{ color: '#FFF' }}>Go Back</Text>
              </TouchableOpacity>
          </SafeAreaView>
      )
  }

  const renderKitchens = () => (
      <FlatList
        data={kitchens}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20 }}
        renderItem={({ item }) => (
            <TouchableOpacity 
                style={[styles.card, { backgroundColor: theme.card }]}
                onPress={() => handleKitchenPress(item)}
            >
                <View style={styles.iconBox}>
                    <Store size={24} color="#FFF" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.kitchenName, { color: theme.text }]}>{item.name}</Text>
                    <Text style={styles.cuisine}>{item.cuisine_type} • {item.menu_items?.length || 0} Items</Text>
                </View>
                <Plus size={20} color={Colors.secondary} />
            </TouchableOpacity>
        )}
        ListHeaderComponent={
            <>
            {showCreate ? (
                <View style={[styles.createForm, { backgroundColor: theme.card }]}>
                    <Text style={[styles.formTitle, { color: theme.text }]}>New Virtual Brand</Text>
                    <TextInput
                        style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                        placeholder="Brand Name"
                        placeholderTextColor="#94A3B8"
                        value={newKitchenName}
                        onChangeText={setNewKitchenName}
                    />
                        <TextInput
                        style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                        placeholder="Cuisine"
                        placeholderTextColor="#94A3B8"
                        value={newCuisine}
                        onChangeText={setNewCuisine}
                    />
                    <View style={styles.formActions}>
                        <TouchableOpacity onPress={() => setShowCreate(false)} style={{ padding: 10 }}>
                            <Text style={{ color: '#94A3B8' }}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.submitButton} onPress={createKitchen}>
                            <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Launch Brand</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                    <TouchableOpacity style={[styles.createButton, { marginBottom: 20 }]} onPress={() => setShowCreate(true)}>
                    <Plus color="#FFF" size={24} />
                    <Text style={styles.createButtonText}>Add Another Brand</Text>
                </TouchableOpacity>
            )}
            </>
        }
      />
  );

  const renderOrders = () => (
    <FlatList
        data={incomingOrders}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20 }}
        renderItem={({ item }) => (
            <View style={[styles.orderCard, { backgroundColor: theme.card }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text style={[styles.orderId, { color: theme.text }]}>#{item.id.slice(0, 5)}</Text>
                    <View style={[styles.statusBadge, 
                        item.status === 'pending' ? { backgroundColor: '#FFD166' } : 
                        item.status === 'cooking' ? { backgroundColor: '#3ED598' } : { backgroundColor: '#94A3B8' }
                    ]}>
                        <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
                    </View>
                </View>
                
                {item.items.map((i: any, idx: number) => (
                    <Text key={idx} style={{ color: theme.text, marginBottom: 4 }}>• {i.quantity}x {i.name}</Text>
                ))}

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
                    <Text style={{ color: theme.text, fontWeight: 'bold' }}>Total: ${item.total_amount.toFixed(2)}</Text>
                    
                    {item.status === 'pending' && (
                        <TouchableOpacity style={styles.actionButton} onPress={() => updateOrderStatus(item.id, 'cooking')}>
                            <Text style={{ color: '#FFF' }}>Start Cooking</Text>
                        </TouchableOpacity>
                    )}
                    {item.status === 'cooking' && (
                        <TouchableOpacity style={styles.actionButton} onPress={() => updateOrderStatus(item.id, 'ready')}>
                            <Text style={{ color: '#FFF' }}>Mark Ready</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        )}
        ListEmptyComponent={
            <Text style={{ color: theme.text, textAlign: 'center', marginTop: 30 }}>No incoming orders</Text>
        }
    />
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 10 }}>
              <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>Ghost Kitchen Network</Text>
      </View>

      {/* Tabs */}
      <View style={{ flexDirection: 'row', padding: 10 }}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'kitchens' && styles.activeTab]} 
            onPress={() => setActiveTab('kitchens')}
          >
              <Store size={18} color={activeTab === 'kitchens' ? '#FFF' : theme.text} />
              <Text style={[styles.tabText, activeTab === 'kitchens' ? { color: '#FFF' } : { color: theme.text }]}>My Kitchens</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'orders' && styles.activeTab]} 
            onPress={() => setActiveTab('orders')}
          >
              <ClipboardList size={18} color={activeTab === 'orders' ? '#FFF' : theme.text} />
              <Text style={[styles.tabText, activeTab === 'orders' ? { color: '#FFF' } : { color: theme.text }]}>Incoming Orders</Text>
          </TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator color={Colors.secondary} style={{ marginTop: 20 }} /> : (
          activeTab === 'kitchens' ? renderKitchens() : renderOrders()
      )}

      {/* Add Item Modal */}
      <Modal visible={showAddItem} transparent animationType="slide">
          <View style={styles.modalOverlay}>
              <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
                  <Text style={[styles.formTitle, { color: theme.text }]}>Add to Menu: {selectedKitchen?.name}</Text>
                  <TextInput
                    style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                    placeholder="Dish Name"
                    placeholderTextColor="#94A3B8"
                    value={itemName}
                    onChangeText={setItemName}
                  />
                   <TextInput
                    style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                    placeholder="Price"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={itemPrice}
                    onChangeText={setItemPrice}
                  />
                   <TextInput
                    style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                    placeholder="Calories"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={itemCalories}
                    onChangeText={setItemCalories}
                  />
                  <View style={styles.formActions}>
                        <TouchableOpacity onPress={() => setShowAddItem(false)} style={{ padding: 10 }}>
                            <Text style={{ color: '#94A3B8' }}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.submitButton} onPress={addMenuItem}>
                            <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Add Item</Text>
                        </TouchableOpacity>
                    </View>
              </View>
          </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  title: { fontSize: 20, fontWeight: 'bold' },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 12 },
  iconBox: { width: 50, height: 50, borderRadius: 16, backgroundColor: Colors.emotions.focus, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  kitchenName: { fontSize: 18, fontWeight: 'bold' },
  cuisine: { color: '#94A3B8' },
  createButton: { backgroundColor: Colors.light.primary, flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, justifyContent: 'center' },
  createButtonText: { color: '#FFF', fontWeight: 'bold', marginLeft: 8 },
  createForm: { padding: 20, borderRadius: 20, marginBottom: 20 },
  formTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12, fontSize: 16 },
  formActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: 10 },
  submitButton: { backgroundColor: Colors.secondary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, marginLeft: 16 },
  backButton: { backgroundColor: Colors.light.primary, padding: 15, borderRadius: 10, marginTop: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { padding: 20, borderRadius: 20 },
  tab: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 12, marginHorizontal: 4, borderRadius: 12, backgroundColor: 'transparent' },
  activeTab: { backgroundColor: Colors.light.primary },
  tabText: { marginLeft: 8, fontWeight: '600' },
  orderCard: { padding: 16, borderRadius: 16, marginBottom: 12 },
  orderId: { fontWeight: 'bold', fontSize: 16 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: 'bold', color: '#FFF' },
  actionButton: { backgroundColor: Colors.secondary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }
});
