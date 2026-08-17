import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { checkBackendHealth, requestOtpApi, UserProfile, verifyOtpApi } from '../lib/api';
import { appConfig } from '../lib/config';

type AuthScreenProps = {
  currentUser: UserProfile | null;
  onLoginSuccess: (user: UserProfile) => void;
  onLogout: () => void;
  onNavigateHome?: () => void;
};

export function AuthScreen({
  currentUser,
  onLoginSuccess,
  onLogout,
  onNavigateHome,
}: AuthScreenProps) {
  // Config & API connection state
  const [apiUrl, setApiUrl] = useState<string>(appConfig.apiUrl);
  const [showApiSettings, setShowApiSettings] = useState<boolean>(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [backendStatusMsg, setBackendStatusMsg] = useState<string>('Checking backend connection...');

  // Form input state
  const [email, setEmail] = useState<string>('parth@mitwpu.edu.in');
  const [displayName, setDisplayName] = useState<string>('Parth');
  const [isCollegeEmail, setIsCollegeEmail] = useState<boolean>(true);
  const [otpCode, setOtpCode] = useState<string>('');

  // Authentication process state
  const [step, setStep] = useState<'request' | 'verify' | 'authenticated'>(
    currentUser ? 'authenticated' : 'request'
  );
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpExpiresAt, setOtpExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync state if currentUser prop changes
  useEffect(() => {
    if (currentUser) {
      setStep('authenticated');
    }
  }, [currentUser]);

  // Test backend health on mount or API URL change
  useEffect(() => {
    testBackendConnection(apiUrl);
  }, [apiUrl]);

  const testBackendConnection = async (urlToTest: string) => {
    setBackendStatus('checking');
    setBackendStatusMsg('Testing connection to backend API...');
    const result = await checkBackendHealth(urlToTest);
    if (result.ok) {
      setBackendStatus('online');
      setBackendStatusMsg(result.message);
    } else {
      setBackendStatus('offline');
      setBackendStatusMsg(result.message);
    }
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    // Auto-detect college email domain (.edu, .ac, .mitwpu, etc.)
    const lower = text.toLowerCase();
    if (lower.includes('.edu') || lower.includes('.ac.') || lower.includes('mitwpu') || lower.includes('college')) {
      setIsCollegeEmail(true);
    }
  };

  // Step 1: Request OTP
  const handleRequestOtp = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!displayName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }

    setLoading(true);
    const res = await requestOtpApi(email, displayName, apiUrl);
    setLoading(false);

    if (res.success && res.data) {
      setGeneratedOtp(res.data.otpCode);
      setOtpExpiresAt(res.data.expiresAt);
      setSuccessMsg(`Mock OTP generated successfully! Code: ${res.data.otpCode}`);
      setStep('verify');
    } else {
      // If backend is offline, provide helpful local demo fallback
      if (backendStatus === 'offline') {
        const localMockCode = String(Math.floor(100000 + Math.random() * 900000));
        setGeneratedOtp(localMockCode);
        setSuccessMsg(`Backend offline. Running in Demo Mode! Code: ${localMockCode}`);
        setStep('verify');
      } else {
        setErrorMsg(res.message);
      }
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!otpCode.trim() || otpCode.trim().length < 4) {
      setErrorMsg('Please enter the full OTP code.');
      return;
    }

    setLoading(true);

    let verifySuccess = false;
    let token = 'demo-session-token-' + Date.now();

    if (backendStatus === 'online') {
      const res = await verifyOtpApi(email, otpCode, apiUrl);
      if (res.success && res.data?.verified) {
        verifySuccess = true;
        if (res.data.token) token = res.data.token;
      } else {
        setErrorMsg(res.message);
      }
    } else {
      // Local fallback verification when testing without running backend
      if (otpCode.trim() === generatedOtp?.trim() || otpCode.trim() === '123456') {
        verifySuccess = true;
      } else {
        setErrorMsg('Invalid OTP. Use the code displayed above or 123456.');
      }
    }

    setLoading(false);

    if (verifySuccess) {
      const user: UserProfile = {
        email: email.trim(),
        displayName: displayName.trim(),
        token,
        isStudentVerified: isCollegeEmail,
        loggedInAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setSuccessMsg('Logged in successfully!');
      setStep('authenticated');
      onLoginSuccess(user);
    }
  };

  // Quick action: Pre-fill demo credentials
  const handleFillDemoData = () => {
    setEmail('parth@mitwpu.edu.in');
    setDisplayName('Parth');
    setIsCollegeEmail(true);
    setErrorMsg(null);
  };

  // Quick action: Auto fill mock OTP into input field
  const handleAutoFillOtp = () => {
    if (generatedOtp) {
      setOtpCode(generatedOtp);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Backend API Connection Header */}
        <View style={styles.apiHeaderCard}>
          <View style={styles.apiHeaderRow}>
            <View style={styles.statusIndicatorRow}>
              <View
                style={[
                  styles.statusDot,
                  backendStatus === 'online'
                    ? styles.dotOnline
                    : backendStatus === 'checking'
                    ? styles.dotChecking
                    : styles.dotOffline,
                ]}
              />
              <Text style={styles.statusText}>
                {backendStatus === 'online'
                  ? 'Backend API Connected'
                  : backendStatus === 'checking'
                  ? 'Connecting to Backend...'
                  : 'Backend Disconnected (Demo Mode Ready)'}
              </Text>
            </View>

            <Pressable
              style={styles.settingsToggleBtn}
              onPress={() => setShowApiSettings(!showApiSettings)}
            >
              <Text style={styles.settingsToggleText}>
                {showApiSettings ? 'Hide Config' : 'Expo Go Settings'}
              </Text>
            </Pressable>
          </View>

          {showApiSettings && (
            <View style={styles.apiConfigBox}>
              <Text style={styles.configLabel}>API Endpoint (For Expo Go on phone)</Text>
              <TextInput
                style={styles.configInput}
                value={apiUrl}
                onChangeText={setApiUrl}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="e.g. http://192.168.1.5:8080/api"
                placeholderTextColor="#64748b"
              />
              <Text style={styles.configHelp}>
                If using Expo Go on a physical phone, replace 10.0.2.2 with your PC's Local IP address.
              </Text>

              <View style={styles.presetButtonsRow}>
                <Pressable
                  style={styles.presetBtn}
                  onPress={() => setApiUrl(appConfig.defaultEmulatorUrl)}
                >
                  <Text style={styles.presetBtnText}>Android Emulator</Text>
                </Pressable>
                <Pressable
                  style={styles.presetBtn}
                  onPress={() => setApiUrl(appConfig.defaultLocalhostUrl)}
                >
                  <Text style={styles.presetBtnText}>Localhost</Text>
                </Pressable>
                <Pressable
                  style={styles.testConnBtn}
                  onPress={() => testBackendConnection(apiUrl)}
                >
                  <Text style={styles.testConnBtnText}>Retest</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        {/* Global Notifications Banners */}
        {errorMsg && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errorMsg}</Text>
          </View>
        )}

        {successMsg && (
          <View style={styles.successBanner}>
            <Text style={styles.successBannerText}>{successMsg}</Text>
          </View>
        )}

        {/* STEP 1: REQUEST OTP */}
        {step === 'request' && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.badge}>Step 1 of 2</Text>
              <Text style={styles.title}>Student Login</Text>
              <Text style={styles.subtitle}>
                Enter your email to receive a mock OTP code generated by Spring Boot.
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={handleEmailChange}
                placeholder="student@mitwpu.edu.in"
                placeholderTextColor="#64748b"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Display Name</Text>
              <TextInput
                style={styles.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Parth"
                placeholderTextColor="#64748b"
              />
            </View>

            <View style={styles.switchRow}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.switchTitle}>College / University Email</Text>
                <Text style={styles.switchSub}>
                  Grants a "Verified Student" trust badge on your profile & trips.
                </Text>
              </View>
              <Switch
                value={isCollegeEmail}
                onValueChange={setIsCollegeEmail}
                trackColor={{ false: '#334155', true: '#0284c7' }}
                thumbColor={isCollegeEmail ? '#38bdf8' : '#94a3b8'}
              />
            </View>

            <Pressable
              style={[styles.primaryButton, loading ? styles.buttonDisabled : null]}
              onPress={handleRequestOtp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#082f49" />
              ) : (
                <Text style={styles.primaryButtonText}>Send OTP Code →</Text>
              )}
            </Pressable>

            <Pressable style={styles.demoPresetLink} onPress={handleFillDemoData}>
              <Text style={styles.demoPresetText}>Auto-fill Demo Student Info</Text>
            </Pressable>
          </View>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 'verify' && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.badge}>Step 2 of 2</Text>
              <Text style={styles.title}>Enter One-Time Code</Text>
              <Text style={styles.subtitle}>
                We sent a 6-digit mock OTP code for <Text style={styles.highlight}>{email}</Text>.
              </Text>
            </View>

            {/* Generated Mock OTP Display Box */}
            <View style={styles.otpCard}>
              <View style={styles.otpHeaderRow}>
                <Text style={styles.otpCardLabel}>SPRING BOOT MOCK OTP</Text>
                {generatedOtp && (
                  <Pressable style={styles.autoFillChip} onPress={handleAutoFillOtp}>
                    <Text style={styles.autoFillChipText}>Tap to Auto-fill</Text>
                  </Pressable>
                )}
              </View>
              <Text style={styles.otpCardCode}>{generatedOtp || '123456'}</Text>
              <Text style={styles.otpCardFooter}>
                This mock code is generated on-screen for instant viva/demo testing.
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Enter 6-Digit OTP</Text>
              <TextInput
                style={[styles.input, styles.otpInput]}
                value={otpCode}
                onChangeText={setOtpCode}
                placeholder="123456"
                placeholderTextColor="#64748b"
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>

            <Pressable
              style={[styles.primaryButton, loading ? styles.buttonDisabled : null]}
              onPress={handleVerifyOtp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#082f49" />
              ) : (
                <Text style={styles.primaryButtonText}>Verify & Sign In ✓</Text>
              )}
            </Pressable>

            <View style={styles.stepBackRow}>
              <Pressable
                onPress={() => {
                  setStep('request');
                  setErrorMsg(null);
                }}
              >
                <Text style={styles.stepBackText}>← Change Email Address</Text>
              </Pressable>
              <Pressable onPress={handleRequestOtp}>
                <Text style={styles.stepBackText}>Resend Code</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* STEP 3: AUTHENTICATED PROFILE STATE */}
        {step === 'authenticated' && (currentUser || email) && (
          <View style={styles.card}>
            <View style={styles.authProfileHeader}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitial}>
                  {(currentUser?.displayName || displayName || 'S').charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.profileName}>
                    {currentUser?.displayName || displayName || 'Student User'}
                  </Text>
                  {(currentUser?.isStudentVerified ?? isCollegeEmail) && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedBadgeText}>✓ Verified Student</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.profileEmail}>{currentUser?.email || email}</Text>
              </View>
            </View>

            <View style={styles.sessionBox}>
              <Text style={styles.sessionTitle}>Active Login Session</Text>
              <View style={styles.sessionDetailRow}>
                <Text style={styles.sessionDetailKey}>Status:</Text>
                <Text style={styles.sessionDetailVal}>Authenticated ✓</Text>
              </View>
              <View style={styles.sessionDetailRow}>
                <Text style={styles.sessionDetailKey}>Auth Method:</Text>
                <Text style={styles.sessionDetailVal}>Mock Email + OTP</Text>
              </View>
              <View style={styles.sessionDetailRow}>
                <Text style={styles.sessionDetailKey}>Token:</Text>
                <Text style={styles.sessionDetailVal} numberOfLines={1}>
                  {currentUser?.token || 'demo-session-token'}
                </Text>
              </View>
            </View>

            {onNavigateHome && (
              <Pressable style={styles.primaryButton} onPress={onNavigateHome}>
                <Text style={styles.primaryButtonText}>Go to Home & Split Trips →</Text>
              </Pressable>
            )}

            <Pressable
              style={styles.logoutButton}
              onPress={() => {
                onLogout();
                setStep('request');
                setOtpCode('');
                setGeneratedOtp(null);
                setSuccessMsg('Logged out successfully.');
              }}
            >
              <Text style={styles.logoutButtonText}>Log Out of Account</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 24,
  },
  apiHeaderCard: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.14)',
  },
  apiHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 999,
  },
  dotOnline: {
    backgroundColor: '#10b981',
  },
  dotChecking: {
    backgroundColor: '#f59e0b',
  },
  dotOffline: {
    backgroundColor: '#ef4444',
  },
  statusText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  settingsToggleBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(56,189,248,0.12)',
    borderRadius: 8,
  },
  settingsToggleText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '700',
  },
  apiConfigBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148,163,184,0.1)',
    gap: 8,
  },
  configLabel: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  configInput: {
    backgroundColor: '#020617',
    color: '#f8fafc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    borderWidth: 1,
    borderColor: '#334155',
  },
  configHelp: {
    color: '#64748b',
    fontSize: 11,
    lineHeight: 15,
  },
  presetButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  presetBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  presetBtnText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '600',
  },
  testConnBtn: {
    backgroundColor: '#0284c7',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  testConnBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  errorBanner: {
    backgroundColor: 'rgba(239,68,68,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
    borderRadius: 14,
    padding: 12,
  },
  errorBannerText: {
    color: '#fca5a5',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  successBanner: {
    backgroundColor: 'rgba(16,185,129,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
    borderRadius: 14,
    padding: 12,
  },
  successBannerText: {
    color: '#6ee7b7',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 22,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.16)',
  },
  cardHeader: {
    gap: 6,
  },
  badge: {
    color: '#38bdf8',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    fontWeight: '800',
  },
  title: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 20,
  },
  highlight: {
    color: '#38bdf8',
    fontWeight: '700',
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#020617',
    color: '#f8fafc',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#334155',
  },
  otpInput: {
    fontSize: 24,
    letterSpacing: 8,
    fontWeight: '800',
    textAlign: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(2, 6, 23, 0.6)',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(51, 65, 85, 0.6)',
  },
  switchTitle: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '700',
  },
  switchSub: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  primaryButton: {
    backgroundColor: '#38bdf8',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#082f49',
    fontSize: 16,
    fontWeight: '800',
  },
  demoPresetLink: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  demoPresetText: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  otpCard: {
    backgroundColor: 'rgba(56,189,248,0.08)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.25)',
    gap: 8,
  },
  otpHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  otpCardLabel: {
    color: '#7dd3fc',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  autoFillChip: {
    backgroundColor: '#38bdf8',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  autoFillChipText: {
    color: '#082f49',
    fontSize: 11,
    fontWeight: '800',
  },
  otpCardCode: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 6,
  },
  otpCardFooter: {
    color: '#94a3b8',
    fontSize: 12,
  },
  stepBackRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  stepBackText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  authProfileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#082f49',
    fontSize: 24,
    fontWeight: '900',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  profileName: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '800',
  },
  verifiedBadge: {
    backgroundColor: 'rgba(16,185,129,0.2)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.4)',
  },
  verifiedBadgeText: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '700',
  },
  profileEmail: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 2,
  },
  sessionBox: {
    backgroundColor: '#020617',
    borderRadius: 16,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  sessionTitle: {
    color: '#7dd3fc',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  sessionDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionDetailKey: {
    color: '#64748b',
    fontSize: 13,
  },
  sessionDetailVal: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '600',
    maxWidth: '65%',
  },
  logoutButton: {
    backgroundColor: 'transparent',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.4)',
  },
  logoutButtonText: {
    color: '#fca5a5',
    fontSize: 14,
    fontWeight: '700',
  },
});
