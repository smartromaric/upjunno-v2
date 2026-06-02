import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Palette, Typography, Radius } from '@/constants/theme';

const MOCK_MESSAGES = [
  { id: '1', from: 'support', text: 'Bonjour Kévine ! Comment puis-je vous aider ?', time: '14:30' },
  { id: '2', from: 'user', text: 'J\'ai été débité mais la course n\'a pas démarré', time: '14:31' },
  { id: '3', from: 'support', text: 'Je comprends, c\'est très frustrant. Pouvez-vous me donner le numéro de la course concernée ?', time: '14:32' },
];

const FAQ = [
  { id: '1', question: 'Comment annuler une course ?', icon: 'close-circle-outline' },
  { id: '2', question: 'Objet oublié dans un véhicule', icon: 'bag-outline' },
  { id: '3', question: 'Problème de paiement', icon: 'card-outline' },
  { id: '4', question: 'Contester un montant', icon: 'receipt-outline' },
];

export default function SupportScreen() {
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState('');
  const [showChat, setShowChat] = useState(false);

  if (showChat) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + 8, paddingBottom: insets.bottom }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => setShowChat(false)} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
          </TouchableOpacity>
          <View style={styles.chatHeaderInfo}>
            <Text style={styles.headerTitle}>Support</Text>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>En ligne</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.chatMessages}>
          {MOCK_MESSAGES.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageBubble,
                msg.from === 'user' ? styles.userBubble : styles.supportBubble,
              ]}
            >
              <Text style={[
                styles.messageText,
                msg.from === 'user' && styles.userMessageText,
              ]}>
                {msg.text}
              </Text>
              <Text style={[
                styles.messageTime,
                msg.from === 'user' && styles.userMessageTime,
              ]}>
                {msg.time}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.chatInput}>
          <TextInput
            style={styles.chatInputField}
            placeholder="Votre message..."
            placeholderTextColor={Palette.gray400}
            value={message}
            onChangeText={setMessage}
          />
          <TouchableOpacity
            style={[styles.sendButton, !message && styles.sendButtonDisabled]}
            activeOpacity={0.7}
          >
            <Ionicons name="send" size={18} color={Palette.white} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Palette.gray800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Support</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Contact options */}
        <View style={styles.contactRow}>
          <TouchableOpacity style={styles.contactCard} onPress={() => setShowChat(true)} activeOpacity={0.7}>
            <View style={[styles.contactIcon, { backgroundColor: Palette.primaryLight }]}>
              <Ionicons name="chatbubble" size={22} color={Palette.primary} />
            </View>
            <Text style={styles.contactLabel}>Chat</Text>
            <Text style={styles.contactDesc}>Réponse rapide</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.contactCard} activeOpacity={0.7}>
            <View style={[styles.contactIcon, { backgroundColor: '#E8FCF1' }]}>
              <Ionicons name="logo-whatsapp" size={22} color="#25D366" />
            </View>
            <Text style={styles.contactLabel}>WhatsApp</Text>
            <Text style={styles.contactDesc}>24h/24</Text>
          </TouchableOpacity>
        </View>

        {/* FAQ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Questions fréquentes</Text>
          {FAQ.map((item) => (
            <TouchableOpacity key={item.id} style={styles.faqCard} activeOpacity={0.7}>
              <Ionicons name={item.icon as any} size={20} color={Palette.gray500} />
              <Text style={styles.faqText}>{item.question}</Text>
              <Ionicons name="chevron-forward" size={16} color={Palette.gray400} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.white },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 12,
  },
  backButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Palette.gray100,
    alignItems: 'center', justifyContent: 'center',
  },
  chatHeaderInfo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: { ...Typography.h3, color: Palette.gray800 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Palette.vtcEco },
  onlineText: { ...Typography.small, color: Palette.vtcEco },
  content: { padding: 20, gap: 28 },
  contactRow: { flexDirection: 'row', gap: 12 },
  contactCard: {
    flex: 1, alignItems: 'center', backgroundColor: Palette.gray50,
    padding: 20, borderRadius: Radius.xl, gap: 8,
  },
  contactIcon: {
    width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
  },
  contactLabel: { ...Typography.bodySemiBold, color: Palette.gray800 },
  contactDesc: { ...Typography.small, color: Palette.gray400 },
  section: { gap: 10 },
  sectionTitle: { ...Typography.h3, color: Palette.gray800 },
  faqCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Palette.gray100,
  },
  faqText: { ...Typography.caption, color: Palette.gray700, flex: 1 },
  // Chat
  chatMessages: { padding: 20, gap: 10, flexGrow: 1 },
  messageBubble: {
    maxWidth: '80%', padding: 12, borderRadius: Radius.lg, gap: 4,
  },
  supportBubble: {
    alignSelf: 'flex-start', backgroundColor: Palette.gray100,
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    alignSelf: 'flex-end', backgroundColor: Palette.primary,
    borderBottomRightRadius: 4,
  },
  messageText: { ...Typography.caption, color: Palette.gray800 },
  userMessageText: { color: Palette.white },
  messageTime: { ...Typography.tiny, color: Palette.gray400, alignSelf: 'flex-end', textTransform: 'none' },
  userMessageTime: { color: 'rgba(255,255,255,0.6)' },
  chatInput: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 20, paddingVertical: 10, borderTopWidth: 1, borderTopColor: Palette.gray100,
  },
  chatInputField: {
    flex: 1, backgroundColor: Palette.gray100, paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: Radius.full, ...Typography.caption, color: Palette.gray800,
  },
  sendButton: {
    width: 42, height: 42, borderRadius: 21, backgroundColor: Palette.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  sendButtonDisabled: { backgroundColor: Palette.gray300 },
});
