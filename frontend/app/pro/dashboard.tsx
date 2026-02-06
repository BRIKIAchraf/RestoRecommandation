import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { kitchen } from '../../services/api';
import { Plus, Store, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function ProDashboard() {
  const { themeMode } = useUserStore();
  const theme = Colors[themeMode];
  const [kitchens, setKitchens] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newKitchenName, setNewKitchenName] = useState('');
  const [newCuisine, setNewCuisine] = useState('');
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
          Alert.alert('Error', 'Failed to create kitchen');
      }
  };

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
                <View style={[styles.card, { backgroundColor: theme.card }]}>
                    <View style={styles.iconBox}>
                        <Store size={24} color="#FFF" />
                    </View>
                    <View>
                        <Text style={[styles.kitchenName, { color: theme.text }]}>{item.name}</Text>
                        <Text style={styles.cuisine}>{item.cuisine_type}</Text>
                    </View>
                    <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>Active</Text>
                    </View>
                </View>
            )}
            ListEmptyComponent={
                !showCreate ? (
                    <View style={styles.emptyState}>
                        <Text style={{ color: theme.text, marginBottom: 20 }}>No kitchens found. Start your empire!</Text>
                        <TouchableOpacity style={styles.createButton} onPress={() => setShowCreate(true)}>
                            <Plus color="#FFF" size={24} />
                            <Text style={styles.createButtonText}>Create New Brand</Text>
                        </TouchableOpacity>
                    </View>
                ) : null
            }
            ListHeaderComponent={
                showCreate ? (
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
                    kitchens.length > 0 ? (
                         <TouchableOpacity style={[styles.createButton, { marginBottom: 20 }]} onPress={() => setShowCreate(true)}>
                            <Plus color="#FFF" size={24} />
                            <Text style={styles.createButtonText}>Add Another Brand</Text>
                        </TouchableOpacity>
                    ) : null
                )
            }
          />
      )}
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
  statusBadge: { marginLeft: 'auto', backgroundColor: 'rgba(62, 213, 152, 0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { color: '#3ED598', fontSize: 12, fontWeight: 'bold' },
  emptyState: { alignItems: 'center', marginTop: 50 },
  createButton: { backgroundColor: Colors.light.primary, flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16 },
  createButtonText: { color: '#FFF', fontWeight: 'bold', marginLeft: 8 },
  createForm: { padding: 20, borderRadius: 20, marginBottom: 20 },
  formTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12, fontSize: 16 },
  formActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: 10 },
  submitButton: { backgroundColor: Colors.secondary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, marginLeft: 16 }
});
