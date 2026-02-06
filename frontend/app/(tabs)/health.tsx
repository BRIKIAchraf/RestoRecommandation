import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { health } from '../../services/api';
import { Heart, Moon, Droplets, Activity, Plus, Minus } from 'lucide-react-native';

export default function HealthScreen() {
  const { themeMode } = useUserStore();
  const theme = Colors[themeMode];
  const [loading, setLoading] = useState(true);
  const [log, setLog] = useState<any>({});
  
  // Local state for inputs
  const [weight, setWeight] = useState('');
  const [sleep, setSleep] = useState('');

  useEffect(() => {
    fetchHealthData();
  }, []);

  const fetchHealthData = async () => {
    try {
      const data = await health.getToday();
      setLog(data);
      if (data.weight_kg) setWeight(data.weight_kg.toString());
      if (data.sleep_hours) setSleep(data.sleep_hours.toString());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const updateHealth = async (data: any) => {
    try {
      const updated = await health.log(data);
      setLog(updated);
    } catch (e) {
      console.error(e);
    }
  };

  const incrementHydration = () => updateHealth({ hydration_ml: 250 });
  const saveMetrics = () => updateHealth({ weight_kg: parseFloat(weight), sleep_hours: parseFloat(sleep) });

  if (loading) {
    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator color={Colors.secondary} size="large" />
        </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Health & Vitals</Text>
        
        {/* Hydration Card */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
            <View style={styles.cardHeader}>
                <View style={styles.iconBox}>
                    <Droplets size={24} color="#3ED598" />
                </View>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Hydration</Text>
            </View>
            
            <View style={styles.counterContainer}>
                <Text style={[styles.value, { color: theme.text }]}>{log.hydration_ml || 0} ml</Text>
                <Text style={styles.subtext}>Target: 2500 ml</Text>
            </View>

            <TouchableOpacity style={styles.addButton} onPress={incrementHydration}>
                <Plus color="#FFF" size={24} />
                <Text style={styles.addButtonText}>Add 250ml</Text>
            </TouchableOpacity>
        </View>

        {/* Metrics Grid */}
        <View style={styles.grid}>
            {/* Weight */}
            <View style={[styles.miniCard, { backgroundColor: theme.card }]}>
                <Activity size={24} color={Colors.emotions.energy} style={{ marginBottom: 8 }} />
                <Text style={[styles.miniTitle, { color: theme.text }]}>Weight (kg)</Text>
                <TextInput
                    style={[styles.input, { color: theme.text }]}
                    value={weight}
                    onChangeText={setWeight}
                    keyboardType="numeric"
                    placeholder="0.0"
                    placeholderTextColor="#94A3B8"
                    onEndEditing={saveMetrics}
                />
            </View>

            {/* Sleep */}
            <View style={[styles.miniCard, { backgroundColor: theme.card }]}>
                <Moon size={24} color={Colors.emotions.focus} style={{ marginBottom: 8 }} />
                <Text style={[styles.miniTitle, { color: theme.text }]}>Sleep (hrs)</Text>
                <TextInput
                    style={[styles.input, { color: theme.text }]}
                    value={sleep}
                    onChangeText={setSleep}
                    keyboardType="numeric"
                    placeholder="0.0"
                    placeholderTextColor="#94A3B8"
                    onEndEditing={saveMetrics}
                />
            </View>
        </View>

        {/* Steps Mockup */}
        <View style={[styles.card, { backgroundColor: theme.card, marginTop: 20 }]}>
            <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Steps Activity</Text>
            </View>
            <View style={{ height: 10, backgroundColor: '#E2E8F0', borderRadius: 5, marginTop: 15, overflow: 'hidden' }}>
                 <View style={{ width: '65%', height: '100%', backgroundColor: Colors.accent }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                <Text style={{ color: theme.text }}>6,543 steps</Text>
                <Text style={{ color: '#94A3B8' }}>Goal: 10,000</Text>
            </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  card: { padding: 20, borderRadius: 24, marginBottom: 16 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  iconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(62, 213, 152, 0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardTitle: { fontSize: 18, fontWeight: '600' },
  counterContainer: { alignItems: 'center', marginVertical: 10 },
  value: { fontSize: 36, fontWeight: 'bold' },
  subtext: { fontSize: 14, color: '#94A3B8', marginTop: 4 },
  addButton: { backgroundColor: '#3ED598', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 12, borderRadius: 16, marginTop: 10 },
  addButtonText: { color: '#FFF', fontWeight: 'bold', marginLeft: 8 },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  miniCard: { width: '48%', padding: 16, borderRadius: 20, alignItems: 'center' },
  miniTitle: { fontSize: 14, marginBottom: 8, opacity: 0.8 },
  input: { fontSize: 24, fontWeight: 'bold', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', width: '80%', textAlign: 'center', paddingBottom: 4 }
});
