import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../../components/Header';
import { EmotionSelector } from '../../components/EmotionSelector';
import { SummaryCard } from '../../components/SummaryCard';
import { Activity, Wallet, Utensils, Zap } from 'lucide-react-native';
import { useEffect } from 'react';
import { ScreenWrapper } from '../../components/ScreenWrapper';

export default function HomeScreen() {
  const { themeMode, initializeUser } = useUserStore();
  const theme = Colors[themeMode];

  useEffect(() => {
      initializeUser();
  }, []);

  return (
    <ScreenWrapper>
        <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
            <Header />
            
            <EmotionSelector />

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Today's Overview</Text>
                
                <SummaryCard 
                    title="Energy Level"
                    value="Medium"
                    subtitle="Peak focused at 10 AM"
                    icon={Zap}
                    color={Colors.emotions.energy}
                />
                
                <SummaryCard 
                    title="Health Score"
                    value="85/100"
                    subtitle="Hydration needed"
                    icon={Activity}
                    color={Colors.secondary}
                />

                <SummaryCard 
                    title="Daily Budget"
                    value="$45.00 left"
                    subtitle="On track"
                    icon={Wallet}
                    color={Colors.accent}
                />

                <SummaryCard 
                    title="Recommended Meal"
                    value="Avocado Salad"
                    subtitle="Perfect for Focus"
                    icon={Utensils}
                    color={Colors.purple}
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
    paddingBottom: 100, // Space for tab bar
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  }
});
