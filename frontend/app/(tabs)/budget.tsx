import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { budget } from '../../services/api';
import { Wallet, TrendingDown, TrendingUp, Plus } from 'lucide-react-native';

export default function BudgetScreen() {
  const { themeMode } = useUserStore();
  const theme = Colors[themeMode];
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
      if (!amount || !desc) return;
      try {
          await budget.addTransaction({
              amount: parseFloat(amount),
              category: 'General',
              description: desc,
              type: 'expense'
          });
          setAmount('');
          setDesc('');
          fetchBudget();
      } catch (e) {
          console.error(e);
      }
  };

  const renderTransaction = ({ item }: { item: any }) => (
      <View style={[styles.txItem, { backgroundColor: theme.card }]}>
          <View style={styles.txIcon}>
             {item.type === 'expense' ? <TrendingDown size={20} color="#FF4D6D" /> : <TrendingUp size={20} color="#3ED598" />}
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.txDesc, { color: theme.text }]}>{item.description}</Text>
              <Text style={styles.txDate}>{new Date(item.date).toLocaleDateString()}</Text>
          </View>
          <Text style={[styles.txAmount, { color: item.type === 'expense' ? '#FF4D6D' : '#3ED598' }]}>
              {item.type === 'expense' ? '-' : '+'}${item.amount}
          </Text>
      </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Budget & Finance</Text>
        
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
        <View style={[styles.addSection, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Add Expense</Text>
            <View style={styles.inputRow}>
                <TextInput
                    style={[styles.input, { color: theme.text, flex: 2 }]}
                    placeholder="Description"
                    placeholderTextColor="#94A3B8"
                    value={desc}
                    onChangeText={setDesc}
                />
                <TextInput
                    style={[styles.input, { color: theme.text, flex: 1, marginLeft: 10 }]}
                    placeholder="Amount"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={amount}
                    onChangeText={setAmount}
                />
                <TouchableOpacity style={styles.addButton} onPress={addExpense}>
                    <Plus color="#FFF" size={24} />
                </TouchableOpacity>
            </View>
        </View>

        {/* Recent Transactions */}
        <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 24, marginBottom: 12 }]}>Recent Activity</Text>
        {recentTx.map(tx => <View key={tx.id}>{renderTransaction({item: tx})}</View>)}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  balanceCard: { backgroundColor: Colors.light.primary, padding: 24, borderRadius: 24, marginBottom: 20 },
  balanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 4 },
  balanceValue: { color: '#FFF', fontSize: 36, fontWeight: 'bold', marginBottom: 16 },
  limitBar: { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, marginBottom: 8 },
  limitText: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  addSection: { padding: 16, borderRadius: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: { backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: 12, padding: 12, fontSize: 16 },
  addButton: { backgroundColor: Colors.emotions.energy, padding: 12, borderRadius: 12, marginLeft: 10 },
  txItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 10 },
  txIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.05)', justifyContent: 'center', alignItems: 'center' },
  txDesc: { fontSize: 16, fontWeight: '500' },
  txDate: { fontSize: 12, opacity: 0.6 },
  txAmount: { fontSize: 16, fontWeight: 'bold' }
});
