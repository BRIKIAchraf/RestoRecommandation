import { View, Text, StyleSheet } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MoodScreen() {
  const { themeMode } = useUserStore();
  const theme = Colors[themeMode];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.text, { color: theme.text }]}>Mood & Mindfulness</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 20, fontWeight: 'bold' }
});
