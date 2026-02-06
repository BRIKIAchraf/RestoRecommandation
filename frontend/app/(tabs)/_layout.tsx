import { Tabs } from 'expo-router';
import { Platform, View, StyleSheet } from 'react-native';
import { Home, Utensils, Heart, Wallet, Brain } from 'lucide-react-native';
import { Colors } from '../../constants/Colors';
import { useUserStore } from '../../store/userStore';
import { BlurView } from 'expo-blur';

export default function TabLayout() {
  const { themeMode } = useUserStore();
  const theme = Colors[themeMode];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarActiveTintColor: Colors.emotions.focus,
        tabBarInactiveTintColor: themeMode === 'dark' ? '#64748B' : '#94A3B8',
        tabBarBackground: () => (
            Platform.OS === 'ios' ? 
            <BlurView intensity={80} style={StyleSheet.absoluteFill} tint={themeMode} /> :
            <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.card, opacity: 0.95 }]} />
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="food"
        options={{
          tabBarIcon: ({ color, size }) => <Utensils size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="health"
        options={{
          tabBarIcon: ({ color, size }) => <Heart size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="budget"
        options={{
          tabBarIcon: ({ color, size }) => <Wallet size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="mood"
        options={{
          tabBarIcon: ({ color, size }) => <Brain size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 25,
    left: 20,
    right: 20,
    elevation: 0,
    backgroundColor: 'transparent',
    borderRadius: 25,
    height: 70,
    borderTopWidth: 0,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  }
});
