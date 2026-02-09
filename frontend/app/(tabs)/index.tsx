import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../../components/Header';
import { EmotionSelector } from '../../components/EmotionSelector';
import { SummaryCard } from '../../components/SummaryCard';
import { Activity, Wallet, Utensils, Zap } from 'lucide-react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { useRouter } from 'expo-router';
import { health, budget } from '../../services/api';

export default function HomeScreen() {
  const { initializeUser, currentEmotion, user } = useUserStore();
  const router = useRouter();
  const [stats, setStats] = useState({
      hydration: 0,
      spent: 0,
      budget: 2000
  });

  useEffect(() => {
      initializeUser();
      fetchQuickStats();
  }, []);

  const fetchQuickStats = async () => {
      try {
          const hData = await health.getToday();
          const bData = await budget.getSummary();
          setStats({
              hydration: hData.hydration_ml || 0,
              spent: bData.summary?.expense || 0,
              budget: 2000 // Mock budget goal
          });
      } catch (e) {
          console.error("Failed to fetch stats");
      }
  };

  const handleNav = (route: string) => {
      router.push(route as any);
  };

  return (
    <ScreenWrapper>
        <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* Header with White text for dark BG */}
            <Header /> 
            
            <EmotionSelector />

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Dashboard</Text>
                
                <SummaryCard 
                    title="Energy Status"
                    value={currentEmotion === 'energy' ? 'High' : currentEmotion === 'sadness' ? 'Low' : 'Stable'}
                    subtitle="Based on your mood"
                    icon={Zap}
                    color="#FFD166"
                    onPress={() => Alert.alert("Energy Tip", "Drink water and stretch!")}
                />
                
                <SummaryCard 
                    title="Hydration"
                    value={`${stats.hydration} / 2500 ml`}
                    subtitle="Daily Goal"
                    icon={Activity}
                    color="#3ED598"
                    onPress={() => handleNav('/(tabs)/health')}
                />

                <SummaryCard 
                    title="Budget Left"
                    value={`$${(stats.budget - stats.spent).toFixed(0)}`}
                    subtitle="Tap to view details"
                    icon={Wallet}
                    color="#FF4D6D"
                    onPress={() => handleNav('/(tabs)/budget')}
                />

                <SummaryCard 
                    title="Food & Mood"
                    value="View Menu"
                    subtitle="Recommendations ready"
                    icon={Utensils}
                    color="#7B61FF"
                    onPress={() => handleNav('/(tabs)/food')}
                />
            </View>

        </ScrollView>
        </SafeAreaView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 100, 
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 16,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  }
});
