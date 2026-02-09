import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { health } from '../../services/api';
import { Heart, Moon, Droplets, Activity, Plus } from 'lucide-react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

export default function HealthScreen() {
  const [loading, setLoading] = useState(true);
  const [log, setLog] = useState<any>({});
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
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      Alert.alert("Error", "Failed to update health log");
    }
  };

  const incrementHydration = () => updateHealth({ hydration_ml: 250 });
  const saveMetrics = () => {
      if(weight || sleep) {
          updateHealth({ weight_kg: parseFloat(weight), sleep_hours: parseFloat(sleep) });
      }
  };

  if (loading) {
    return (
        <ScreenWrapper>
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator color="#FFF" size="large" />
            </View>
        </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
        <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.headerTitle}>Health & Vitals</Text>
            
            {/* Hydration Card */}
            <View style={styles.cardContainer}>
                <BlurView intensity={30} tint="dark" style={styles.glassCard}>
                    <View style={styles.cardHeader}>
                        <View style={styles.iconBox}>
                            <Droplets size={24} color="#3ED598" />
                        </View>
                        <Text style={styles.cardTitle}>Hydration</Text>
                    </View>
                    
                    <View style={styles.counterContainer}>
                        <Text style={styles.value}>{log.hydration_ml || 0} ml</Text>
                        <Text style={styles.subtext}>Target: 2500 ml</Text>
                    </View>

                    <TouchableOpacity style={styles.addButton} onPress={incrementHydration}>
                        <Plus color="#FFF" size={24} />
                        <Text style={styles.addButtonText}>Add 250ml</Text>
                    </TouchableOpacity>
                </BlurView>
            </View>

            {/* Metrics Grid */}
            <View style={styles.grid}>
                {/* Weight */}
                <View style={styles.miniCardContainer}>
                    <BlurView intensity={30} tint="dark" style={styles.miniGlass}>
                        <Activity size={24} color="#FFD166" style={{ marginBottom: 8 }} />
                        <Text style={styles.miniTitle}>Weight (kg)</Text>
                        <TextInput
                            style={styles.input}
                            value={weight}
                            onChangeText={setWeight}
                            keyboardType="numeric"
                            placeholder="0.0"
                            placeholderTextColor="rgba(255,255,255,0.3)"
                            onEndEditing={saveMetrics}
                            returnKeyType="done"
                        />
                    </BlurView>
                </View>

                {/* Sleep */}
                <View style={styles.miniCardContainer}>
                    <BlurView intensity={30} tint="dark" style={styles.miniGlass}>
                        <Moon size={24} color="#7B61FF" style={{ marginBottom: 8 }} />
                        <Text style={styles.miniTitle}>Sleep (hrs)</Text>
                        <TextInput
                            style={styles.input}
                            value={sleep}
                            onChangeText={setSleep}
                            keyboardType="numeric"
                            placeholder="0.0"
                            placeholderTextColor="rgba(255,255,255,0.3)"
                            onEndEditing={saveMetrics}
                            returnKeyType="done"
                        />
                    </BlurView>
                </View>
            </View>

        </ScrollView>
        </SafeAreaView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFF', marginBottom: 20 },
  
  cardContainer: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  glassCard: { padding: 20 },
  
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  iconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(62, 213, 152, 0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#FFF' },
  
  counterContainer: { alignItems: 'center', marginVertical: 10 },
  value: { fontSize: 42, fontWeight: 'bold', color: '#FFF' },
  subtext: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  
  addButton: { backgroundColor: '#3ED598', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 16, borderRadius: 16, marginTop: 10 },
  addButtonText: { color: '#FFF', fontWeight: 'bold', marginLeft: 8, fontSize: 16 },
  
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  miniCardContainer: { width: '48%', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  miniGlass: { padding: 16, alignItems: 'center', height: 140, justifyContent: 'center' },
  miniTitle: { fontSize: 14, marginBottom: 8, color: 'rgba(255,255,255,0.7)' },
  input: { fontSize: 28, fontWeight: 'bold', color: '#FFF', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.2)', width: '80%', textAlign: 'center', paddingBottom: 4 }
});
