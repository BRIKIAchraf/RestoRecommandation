import { Tabs } from 'expo-router';
import { Platform, View, StyleSheet } from 'react-native';
import { Home, Utensils, Heart, Wallet, Brain, MessageSquare } from 'lucide-react-native';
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
      
      {/* Central Chat AI Button */}
      <Tabs.Screen
        name="chat"
        options={{
          tabBarIcon: ({ focused }) => (
              <View style={[styles.chatButton, { backgroundColor: focused ? Colors.emotions.focus : theme.text }]}>
                  <MessageSquare size={24} color="#FFF" />
              </View>
          ),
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
      {/* Hiding old Mood tab to make space, can merge into Home or keep if space allows. 
          Expo Router 5 tabs limit is not hard but standard. Let's keep mood hidden or replace it.
      */}
       <Tabs.Screen
        name="mood"
        options={{
          href: null, // Hidden from tab bar but accessible if needed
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
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  chatButton: {
      width: 50,
      height: 50,
      borderRadius: 25,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20, // Float up
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 5,
      elevation: 5,
  }
});
