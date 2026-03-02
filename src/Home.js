import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ArrowUp, Plus, Trash2 } from 'lucide-react-native';
import Config from 'react-native-config';

const GEMINI_API_KEY = "AIzaSyDJ8S-Zb7ChWUamZhCpxwNabcNijgNZiLA";

// const genAI = new GoogleGenerativeAI(Config.GEMINI_API_KEY);
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);


const Home = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const chatRef = useRef(null);
  const scrollViewRef = useRef(null);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);

    const currentInput = input;
    setInput('');
    setLoading(true);

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

      if (!chatRef.current) {
        chatRef.current = model.startChat({
          history: [],
          generationConfig: { maxOutputTokens: 1000 },
        });
      }

      const result = await chatRef.current.sendMessage(currentInput);
      const response = await result.response;
      const text = response.text();

      setMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error('Detailed Error:', error);
      let msg = "I'm having trouble connecting.";
      if (String(error?.message || '').includes('404')) {
        msg = "Model not found. Check AI Studio model name.";
      }
      setMessages(prev => [...prev, { role: 'model', text: msg }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    chatRef.current = null;
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* HEADER */}
      <View style={styles.header}>
        {/* left placeholder to keep title centered */}
        <View style={styles.headerSide} />

        <Text style={styles.title}>ChatMonks</Text>

        <View style={styles.headerSide}>
          {messages.length > 0 && (
            <TouchableOpacity onPress={clearChat} style={styles.clearBtn}>
              <Trash2 size={18} color="#fff" />
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* MESSAGES */}
      <ScrollView
        style={styles.messagesContainer}
        ref={scrollViewRef}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        {messages.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>👋 Hi! Ask me anything.</Text>
            <Text style={styles.emptySubText}>Dark mode • Clean UI • Fast replies</Text>
          </View>
        )}

        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <View
              key={index}
              style={[
                styles.messageBubble,
                isUser ? styles.userBubble : styles.aiBubble,
              ]}
            >
              <Text style={[styles.messageText, isUser && styles.userText]}>
                {msg.text}
              </Text>
            </View>
          );
        })}

        {loading && (
          <View style={styles.loadingBubble}>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.loadingText}>Thinking...</Text>
          </View>
        )}
      </ScrollView>

      {/* INPUT */}
      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.iconButton} disabled={loading}>
          <Plus color="#fff" size={22} />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Type your message..."
          placeholderTextColor="#7a7a7a"
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={500}
        />

        <TouchableOpacity
          style={[styles.sendButton, (loading || !input.trim()) && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={loading || !input.trim()}
        >
          <ArrowUp color="#000" size={22} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  // AMOLED black background
  container: {
    flex: 1,
    backgroundColor: '#000',
  },

  header: {
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
    backgroundColor: '#000',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  // same width on both sides => title stays centered always
  headerSide: {
    width: 90,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },

  title: {
    flex: 1,
    textAlign: 'center',
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    backgroundColor: '#0b0b0b',
  },
  clearText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },

  messagesContainer: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 14,
  },

  emptyState: {
    marginTop: 120,
    alignItems: 'center',
  },
  emptyText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },
  emptySubText: {
    marginTop: 8,
    color: '#8b8b8b',
    fontSize: 13,
    fontWeight: '600',
  },

  messageBubble: {
    maxWidth: '85%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
  },

  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#0b0b0b',
    borderColor: '#2a2a2a',
  },

  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#000',
    borderColor: '#1f1f1f',
  },

  messageText: {
    color: '#eaeaea',
    fontSize: 15.5,
    lineHeight: 22,
  },
  userText: {
    color: '#ffffff',
  },

  loadingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 10,
  },
  loadingText: {
    marginLeft: 8,
    color: '#a0a0a0',
    fontStyle: 'italic',
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#1a1a1a',
    backgroundColor: '#000',
  },

  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    backgroundColor: '#0b0b0b',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  input: {
    flex: 1,
    backgroundColor: '#0b0b0b',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#fff',
    maxHeight: 110,
    marginRight: 10,
  },

  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.35,
  },
});

export default Home;