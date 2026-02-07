import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput, ScrollView, Modal } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { kitchen } from '../../services/api';
import { Plus, Store, ArrowLeft, Utensils } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function ProDashboard() {
  const { themeMode, user } = useUserStore();
  const theme = Colors[themeMode];
  const [kitchens, setKitchens] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [selectedKitchen, setSelectedKitchen] = useState<any>(null);

  // Kitchen Form
  const [newKitchenName, setNewKitchenName] = useState('');
  const [newCuisine, setNewCuisine] = useState('');

  // Menu Item Form
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCalories, setItemCalories] = useState('');
  const [itemTag, setItemTag] = useState('');

  const router = useRouter();

  useEffect(() => {
    fetchKitchens();
  }, []);

  const fetchKitchens = async () => {
    try {
      const data = await kitchen.getMyKitchens();
      setKitchens(data);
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
          fetchKitchens();
      } catch (e) {
          Alert.alert('Error', 'Failed to create kitchen. Ensure you have a Business account.');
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
              emotions: ['energy'] // Default for now
          });
          Alert.alert('Success', 'Item added!');
          setShowAddItem(false);
          setItemName('');
          setItemPrice('');
          fetchKitchens();
      } catch (e) {
          Alert.alert('Error', 'Failed to add item');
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 10 }}>
              <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>Ghost Kitchen Network</Text>
      </View>

      {loading ? (
          <ActivityIndicator color={Colors.secondary} />
      ) : (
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
                            placeholder="Brand Name (e.g. Burger King)"
                            placeholderTextColor="#94A3B8"
                            value={newKitchenName}
                            onChangeText={setNewKitchenName}
                        />
                         <TextInput
                            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                            placeholder="Cuisine (e.g. American)"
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
                    placeholder="Price (e.g. 12.99)"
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
                  <TextInput
                    style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                    placeholder="Tag (e.g. Vegan)"
                    placeholderTextColor="#94A3B8"
                    value={itemTag}
                    onChangeText={setItemTag}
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
  modalContent: { padding: 20, borderRadius: 20 }
});
