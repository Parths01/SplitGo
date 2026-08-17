import { useNavigation } from '@react-navigation/native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export function HomeScreen() {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>SplitGo mobile</Text>
      <Text style={styles.title}>Split trips, track expenses, and chat live.</Text>
      <Text style={styles.body}>
        Expo keeps the Linux setup lightweight while the Spring Boot backend handles mock OTP login,
        PostgreSQL persistence, and the API layer.
      </Text>

      <View style={styles.row}>
        <Pressable style={styles.primaryButton} onPress={() => navigation.navigate('Auth')}>
          <Text style={styles.primaryButtonText}>Start login</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => navigation.navigate('Chat')}>
          <Text style={styles.secondaryButtonText}>Open chat</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 16,
    borderRadius: 28,
    padding: 24,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  eyebrow: {
    color: '#7dd3fc',
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: '#f8fafc',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
  },
  body: {
    color: '#cbd5e1',
    fontSize: 15,
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  primaryButton: {
    backgroundColor: '#38bdf8',
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  primaryButtonText: {
    color: '#082f49',
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  secondaryButtonText: {
    color: '#e2e8f0',
    fontWeight: '700',
  },
});
