import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { themeMode, name } = useUserStore();
  const theme = Colors[themeMode];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.greeting, { color: theme.text }]}>Hello, {name}</Text>
        <Text style={[styles.subtitle, { color: theme.text }]}>How are you feeling today?</Text>
        
        {/* Placeholder for Emotion Selector */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={{ color: theme.text }}>Emotion Selector Component Here</Text>
        </View>

        {/* Placeholder for Daily Summary */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
           <Text style={{ color: theme.text }}>Daily Summary Component Here</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginBottom: 24,
  },
  card: {
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    minHeight: 100,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 2,
  }
});
