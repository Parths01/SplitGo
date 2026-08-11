import { StyleSheet, Text, View } from 'react-native';

type AuthScreenProps = {
  email: string;
  otpCode: string | null;
};

export function AuthScreen({ email, otpCode }: AuthScreenProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Mock OTP login</Text>
      <Text style={styles.body}>Backend endpoint: {email}</Text>
      <Text style={styles.body}>
        The Spring Boot API will generate a one-time code and show it on screen for demo login.
      </Text>
      <View style={styles.otpBox}>
        <Text style={styles.otpLabel}>Current OTP</Text>
        <Text style={styles.otpValue}>{otpCode ?? 'Request one from the API'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    borderRadius: 24,
    padding: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.18)',
  },
  title: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '800',
  },
  body: {
    color: '#cbd5e1',
    fontSize: 14,
    lineHeight: 20,
  },
  otpBox: {
    marginTop: 4,
    borderRadius: 18,
    padding: 16,
    backgroundColor: 'rgba(56,189,248,0.12)',
  },
  otpLabel: {
    color: '#7dd3fc',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  otpValue: {
    color: '#f8fafc',
    fontSize: 28,
    letterSpacing: 4,
    fontWeight: '900',
  },
});
