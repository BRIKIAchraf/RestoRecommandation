import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useUserStore } from '../../store/userStore';
import { Colors } from '../../constants/Colors';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { chat } from '../../services/api';
import { Send, Bot, User as UserIcon } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

export default function ChatScreen() {
    const { themeMode, currentEmotion } = useUserStore();
    const theme = Colors[themeMode];
    const [messages, setMessages] = useState<Message[]>([
        { id: '1', role: 'assistant', content: `Hello! I'm Vivora. I see you're feeling ${currentEmotion || 'okay'}. How can I assist you today?`, timestamp: new Date() }
    ]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    const sendMessage = async () => {
        if (!inputText.trim()) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', content: inputText, timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);
        setInputText('');
        setLoading(true);

        try {
            const response = await chat.sendMessage(userMsg.content, { emotion: currentEmotion });
            const botMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: response.content, timestamp: new Date() };
            setMessages(prev => [...prev, botMsg]);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setTimeout(() => flatListRef.current?.scrollToEnd(), 200);
    }, [messages]);

    const renderMessage = ({ item }: { item: Message }) => {
        const isUser = item.role === 'user';
        return (
            <View style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowBot]}>
                {!isUser && (
                    <View style={[styles.avatar, { backgroundColor: Colors.emotions.focus }]}>
                        <Bot size={16} color="#FFF" />
                    </View>
                )}
                <View style={[
                    styles.bubble, 
                    isUser ? { backgroundColor: Colors.secondary } : { backgroundColor: theme.card }
                ]}>
                    <Text style={[styles.msgText, { color: isUser ? '#FFF' : theme.text }]}>{item.content}</Text>
                </View>
                {isUser && (
                    <View style={[styles.avatar, { backgroundColor: Colors.light.primary }]}>
                        <UserIcon size={16} color="#FFF" />
                    </View>
                )}
            </View>
        );
    };

    return (
        <ScreenWrapper>
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={[styles.title, { color: theme.text }]}>Vivora Assistant</Text>
                    <Text style={{ color: '#94A3B8' }}>Your Human OS AI</Text>
                </View>

                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={item => item.id}
                    renderItem={renderMessage}
                    contentContainerStyle={styles.listContent}
                />

                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={90}>
                    <View style={[styles.inputContainer, { backgroundColor: theme.card }]}>
                        <TextInput
                            style={[styles.input, { color: theme.text }]}
                            placeholder="Ask me anything..."
                            placeholderTextColor="#94A3B8"
                            value={inputText}
                            onChangeText={setInputText}
                        />
                        <TouchableOpacity 
                            style={[styles.sendButton, { backgroundColor: Colors.secondary }]}
                            onPress={sendMessage}
                            disabled={loading}
                        >
                            {loading ? <ActivityIndicator color="#FFF" size="small" /> : <Send size={20} color="#FFF" />}
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { alignItems: 'center', padding: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
    title: { fontSize: 18, fontWeight: 'bold' },
    listContent: { padding: 20 },
    msgRow: { flexDirection: 'row', marginBottom: 16, alignItems: 'flex-end' },
    msgRowUser: { justifyContent: 'flex-end' },
    msgRowBot: { justifyContent: 'flex-start' },
    avatar: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginHorizontal: 8 },
    bubble: { padding: 12, borderRadius: 20, maxWidth: '75%' },
    msgText: { fontSize: 16 },
    inputContainer: { flexDirection: 'row', padding: 12, margin: 16, borderRadius: 30, alignItems: 'center' },
    input: { flex: 1, fontSize: 16, marginLeft: 10 },
    sendButton: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' }
});
