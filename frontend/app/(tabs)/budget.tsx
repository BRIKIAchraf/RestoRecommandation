import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { budget } from '../../services/api';
import { Wallet, TrendingDown, TrendingUp, Plus } from 'lucide-react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

export default function BudgetScreen() {
  const [summary, setSummary] = useState<any>({});
  const [recentTx, setRecentTx] = useState<any[]>([]);
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    fetchBudget();
  }, []);

  const fetchBudget = async () => {
    try {
      const data = await budget.getSummary();
      setSummary(data.summary || {});
      setRecentTx(data.recent || []);
    } catch (e) {
      console.error(e);
    }
  };

  const addExpense = async () => {
      if (!amount || !desc) {
          Alert.alert("Missing Info", "Please enter description and amount");
          return;
      }
      try {
          await budget.addTransaction({
              amount: parseFloat(amount),
              category: 'General',
              description: desc,
              type: 'expense'
          });
          setAmount('');
          setDesc('');
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          fetchBudget();
      } catch (e) {
          Alert.alert("Error", "Failed to add transaction");
      }
  };

  const renderTransaction = ({ item }: { item: any }) => (
      <BlurView intensity={20} tint="dark" style={styles.txItem}>
          <View style={styles.txIcon}>
             {item.type === 'expense' ? <TrendingDown size={20} color="#FF4D6D" /> : <TrendingUp size={20} color="#3ED598" />}
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.txDesc}>{item.description}</Text>
              <Text style={styles.txDate}>{new Date(item.date).toLocaleDateString()}</Text>
          </View>
          <Text style={[styles.txAmount, { color: item.type === 'expense' ? '#FF4D6D' : '#3ED598' }]}>
              {item.type === 'expense' ? '-' : '+'}${item.amount}
          </Text>
      </BlurView>
  );

  return (
    <ScreenWrapper>
        <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.headerTitle}>Budget & Finance</Text>
            
            {/* Balance Card */}
            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Total Spent</Text>
                <Text style={styles.balanceValue}>${summary.expense || 0}</Text>
                <View style={styles.limitBar}>
                    <View style={{ width: '45%', height: '100%', backgroundColor: '#FFF', borderRadius: 4 }} />
                </View>
                <Text style={styles.limitText}>Monthly Budget: $2000</Text>
            </View>

            {/* Add Transaction */}
            <View style={styles.addSectionContainer}>
                <BlurView intensity={30} tint="dark" style={styles.addSection}>
                    <Text style={styles.sectionTitle}>Quick Add Expense</Text>
                    <View style={styles.inputRow}>
                        <TextInput
                            style={[styles.input, { flex: 2 }]}
                            placeholder="Description"
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            value={desc}
                            onChangeText={setDesc}
                        />
                        <TextInput
                            style={[styles.input, { flex: 1, marginLeft: 10 }]}
                            placeholder="Amount"
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            keyboardType="numeric"
                            value={amount}
                            onChangeText={setAmount}
                        />
                        <TouchableOpacity style={styles.addButton} onPress={addExpense}>
                            <Plus color="#FFF" size={24} />
                        </TouchableOpacity>
                    </View>
                </BlurView>
            </View>

            {/* Recent Transactions */}
            <Text style={styles.recentTitle}>Recent Activity</Text>
            {recentTx.map(tx => <View key={tx.id} style={{ marginBottom: 10, borderRadius: 16, overflow: 'hidden' }}>{renderTransaction({item: tx})}</View>)}

        </ScrollView>
        </SafeAreaView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFF', marginBottom: 20 },
  
  balanceCard: { backgroundColor: '#FF4D6D', padding: 24, borderRadius: 24, marginBottom: 20, shadowColor: "#FF4D6D", shadowOffset: {width: 0, height: 8}, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 4 },
  balanceValue: { color: '#FFF', fontSize: 36, fontWeight: 'bold', marginBottom: 16 },
  limitBar: { height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3, marginBottom: 8 },
  limitText: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  
  addSectionContainer: { borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  addSection: { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#FFF', marginBottom: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: 14, fontSize: 16, color: '#FFF' },
  addButton: { backgroundColor: '#3ED598', padding: 12, borderRadius: 12, marginLeft: 10 },
  
  recentTitle: { fontSize: 18, fontWeight: '600', color: '#FFF', marginTop: 24, marginBottom: 12 },
  txItem: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  txIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  txDesc: { fontSize: 16, fontWeight: '500', color: '#FFF' },
  txDate: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  txAmount: { fontSize: 16, fontWeight: 'bold' }
});
