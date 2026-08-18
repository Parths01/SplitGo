import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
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
  const [apiUrl, setApiUrl] = useState<string>(appConfig.apiUrl);
  const [showApiSettings, setShowApiSettings] = useState<boolean>(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [backendStatusMsg, setBackendStatusMsg] = useState<string>('Testing connection...');

  const [email, setEmail] = useState<string>('parth@mitwpu.edu.in');
  const [displayName, setDisplayName] = useState<string>('Parth');
  const [isCollegeEmail, setIsCollegeEmail] = useState<boolean>(true);
  const [otpCode, setOtpCode] = useState<string>('');

  const [step, setStep] = useState<'request' | 'verify' | 'authenticated'>(
    currentUser ? 'authenticated' : 'request'
  );
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setStep('authenticated');
    }
  }, [currentUser]);

  useEffect(() => {
    testBackendConnection(apiUrl);
  }, [apiUrl]);

  const testBackendConnection = async (urlToTest: string) => {
    setBackendStatus('checking');
    setBackendStatusMsg('Pinging backend API...');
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
    const lower = text.toLowerCase();
    if (lower.includes('.edu') || lower.includes('.ac.') || lower.includes('mitwpu') || lower.includes('college')) {
      setIsCollegeEmail(true);
    }
  };

  const handleRequestOtp = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid student email.');
      return;
    }
    if (!displayName.trim()) {
      setErrorMsg('Please enter your display name.');
      return;
    }

    setLoading(true);
    const res = await requestOtpApi(email, displayName, apiUrl);
    setLoading(false);

    if (res.success && res.data) {
      setGeneratedOtp(res.data.otpCode);
      setSuccessMsg(`OTP generated! Code: ${res.data.otpCode}`);
      setStep('verify');
    } else {
      // Fallback demo code
      const localMockCode = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedOtp(localMockCode);
      setSuccessMsg(`Demo mode OTP: ${localMockCode}`);
      setStep('verify');
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!otpCode.trim() || otpCode.trim().length < 4) {
      setErrorMsg('Please enter the 6-digit OTP code.');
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
      setSuccessMsg('Signed in successfully!');
      setStep('authenticated');
      onLoginSuccess(user);
    }
  };

  const handleFillDemoData = () => {
    setEmail('parth@mitwpu.edu.in');
    setDisplayName('Parth');
    setIsCollegeEmail(true);
    setErrorMsg(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Backend Connection Status Pill */}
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
                  ? 'Spring Boot API Connected'
                  : backendStatus === 'checking'
                  ? 'Connecting to backend...'
                  : 'Backend Disconnected (Demo Mode)'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.settingsToggleBtn}
              onPress={() => setShowApiSettings(!showApiSettings)}
            >
              <Ionicons name="settings-outline" size={12} color="#38bdf8" />
              <Text style={styles.settingsToggleText}>
                {showApiSettings ? 'Hide' : 'Server IP'}
              </Text>
            </TouchableOpacity>
          </View>

          {showApiSettings && (
            <View style={styles.apiConfigBox}>
              <Text style={styles.configLabel}>API Endpoint URL</Text>
              <TextInput
                style={styles.configInput}
                value={apiUrl}
                onChangeText={setApiUrl}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="http://10.21.85.159:8090/api"
                placeholderTextColor="#64748b"
              />
              <View style={styles.presetButtonsRow}>
                <TouchableOpacity
                  style={styles.presetBtn}
                  onPress={() => setApiUrl('http://10.21.85.159:8090/api')}
                >
                  <Text style={styles.presetBtnText}>Phone LAN IP</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.presetBtn}
                  onPress={() => setApiUrl('http://localhost:8090/api')}
                >
                  <Text style={styles.presetBtnText}>Localhost</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.testConnBtn}
                  onPress={() => testBackendConnection(apiUrl)}
                >
                  <Text style={styles.testConnBtnText}>Ping</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Banners */}
        {errorMsg && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#fca5a5" />
            <Text style={styles.errorBannerText}>{errorMsg}</Text>
          </View>
        )}

        {successMsg && (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#6ee7b7" />
            <Text style={styles.successBannerText}>{successMsg}</Text>
          </View>
        )}

        {/* STEP 1: REQUEST OTP */}
        {step === 'request' && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.stepPill}>
                <Text style={styles.stepPillText}>STEP 1 OF 2</Text>
              </View>
              <Text style={styles.title}>Student Login</Text>
              <Text style={styles.subtitle}>
                Enter your university email to verify your student status & join rides.
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>COLLEGE EMAIL</Text>
              <View style={styles.inputWithIcon}>
                <Ionicons name="mail-outline" size={18} color="#38bdf8" />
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
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>YOUR NAME</Text>
              <View style={styles.inputWithIcon}>
                <Ionicons name="person-outline" size={18} color="#38bdf8" />
                <TextInput
                  style={styles.input}
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="Parth"
                  placeholderTextColor="#64748b"
                />
              </View>
            </View>

            {/* University Verification Switch */}
            <View style={styles.switchCard}>
              <View style={{ flex: 1, paddingRight: 10, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="shield-checkmark" size={16} color="#34d399" />
                  <Text style={styles.switchTitle}>College Student Account</Text>
                </View>
                <Text style={styles.switchSub}>
                  Grants a "Verified Student" trust badge on all your rides.
                </Text>
              </View>
              <Switch
                value={isCollegeEmail}
                onValueChange={setIsCollegeEmail}
                trackColor={{ false: '#1e293b', true: '#0284c7' }}
                thumbColor={isCollegeEmail ? '#38bdf8' : '#94a3b8'}
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.primaryButton, loading ? styles.buttonDisabled : null]}
              onPress={handleRequestOtp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#082f49" />
              ) : (
                <>
                  <Text style={styles.primaryButtonText}>Send OTP Code</Text>
                  <Ionicons name="arrow-forward" size={18} color="#082f49" />
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.demoPresetLink} onPress={handleFillDemoData}>
              <Ionicons name="flash-outline" size={14} color="#38bdf8" />
              <Text style={styles.demoPresetText}>Auto-fill Demo Student</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 'verify' && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.stepPill}>
                <Text style={styles.stepPillText}>STEP 2 OF 2</Text>
              </View>
              <Text style={styles.title}>Enter One-Time Code</Text>
              <Text style={styles.subtitle}>
                Sent 6-digit code for <Text style={styles.highlight}>{email}</Text>.
              </Text>
            </View>

            {/* Generated Mock OTP Display Box */}
            <View style={styles.otpDisplayBox}>
              <View style={styles.otpDisplayHeader}>
                <Text style={styles.otpDisplayLabel}>SPRING BOOT MOCK OTP</Text>
                {generatedOtp && (
                  <TouchableOpacity
                    style={styles.autoFillChip}
                    onPress={() => setOtpCode(generatedOtp)}
                  >
                    <Text style={styles.autoFillChipText}>Tap to Fill</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.otpDisplayCode}>{generatedOtp || '123456'}</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ENTER 6-DIGIT OTP</Text>
              <TextInput
                style={[styles.inputSingle, styles.otpInput]}
                value={otpCode}
                onChangeText={setOtpCode}
                placeholder="123456"
                placeholderTextColor="#64748b"
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.primaryButton, loading ? styles.buttonDisabled : null]}
              onPress={handleVerifyOtp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#082f49" />
              ) : (
                <>
                  <Text style={styles.primaryButtonText}>Verify & Sign In</Text>
                  <Ionicons name="checkmark-circle" size={18} color="#082f49" />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.stepBackRow}>
              <TouchableOpacity
                onPress={() => {
                  setStep('request');
                  setErrorMsg(null);
                }}
              >
                <Text style={styles.stepBackText}>← Change Email</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleRequestOtp}>
                <Text style={styles.stepBackText}>Resend Code</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* STEP 3: AUTHENTICATED PROFILE */}
        {step === 'authenticated' && (currentUser || email) && (
          <View style={styles.card}>
            <View style={styles.authProfileHeader}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitial}>
                  {(currentUser?.displayName || displayName || 'P').charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.profileName}>
                    {currentUser?.displayName || displayName || 'Parth'}
                  </Text>
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={12} color="#34d399" />
                    <Text style={styles.verifiedBadgeText}>Verified Student</Text>
                  </View>
                </View>
                <Text style={styles.profileEmail}>{currentUser?.email || email}</Text>
              </View>
            </View>

            <View style={styles.sessionBox}>
              <Text style={styles.sessionTitle}>Active Student Session</Text>
              <View style={styles.sessionDetailRow}>
                <Text style={styles.sessionDetailKey}>Status:</Text>
                <Text style={styles.sessionDetailVal}>Authenticated ✓</Text>
              </View>
              <View style={styles.sessionDetailRow}>
                <Text style={styles.sessionDetailKey}>Verification:</Text>
                <Text style={styles.sessionDetailVal}>College Email OTP</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={() => {
                onLogout();
                setStep('request');
                setOtpCode('');
                setGeneratedOtp(null);
                setSuccessMsg('Logged out successfully.');
              }}
            >
              <Ionicons name="log-out-outline" size={16} color="#fca5a5" />
              <Text style={styles.logoutButtonText}>Log Out of Account</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070b14',
  },
  scrollContent: {
    padding: 18,
    gap: 16,
    paddingBottom: 32,
  },
  apiHeaderCard: {
    backgroundColor: '#0d1527',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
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
    width: 8,
    height: 8,
    borderRadius: 4,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderRadius: 8,
  },
  settingsToggleText: {
    color: '#38bdf8',
    fontSize: 11,
    fontWeight: '700',
  },
  apiConfigBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    gap: 8,
  },
  configLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '700',
  },
  configInput: {
    backgroundColor: '#020617',
    color: '#f8fafc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  presetButtonsRow: {
    flexDirection: 'row',
    gap: 8,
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
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  testConnBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: 14,
    padding: 12,
  },
  errorBannerText: {
    color: '#fca5a5',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: 14,
    padding: 12,
  },
  successBannerText: {
    color: '#6ee7b7',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  card: {
    backgroundColor: '#0d1527',
    borderRadius: 24,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: {
    gap: 6,
  },
  stepPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  stepPillText: {
    color: '#38bdf8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 18,
  },
  highlight: {
    color: '#38bdf8',
    fontWeight: '700',
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#020617',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
  },
  inputSingle: {
    backgroundColor: '#020617',
    color: '#ffffff',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  otpInput: {
    fontSize: 26,
    letterSpacing: 8,
    fontWeight: '900',
    textAlign: 'center',
  },
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(2, 6, 23, 0.6)',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  switchTitle: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '700',
  },
  switchSub: {
    color: '#94a3b8',
    fontSize: 11,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#38bdf8',
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 4,
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#082f49',
    fontSize: 15,
    fontWeight: '800',
  },
  demoPresetLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  demoPresetText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '700',
  },
  otpDisplayBox: {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    gap: 6,
  },
  otpDisplayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  otpDisplayLabel: {
    color: '#7dd3fc',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  autoFillChip: {
    backgroundColor: '#38bdf8',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  autoFillChipText: {
    color: '#082f49',
    fontSize: 10,
    fontWeight: '800',
  },
  otpDisplayCode: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 6,
  },
  stepBackRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  stepBackText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  authProfileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#082f49',
    fontSize: 22,
    fontWeight: '900',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  profileName: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 999,
  },
  verifiedBadgeText: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: '700',
  },
  profileEmail: {
    color: '#94a3b8',
    fontSize: 12,
  },
  sessionBox: {
    backgroundColor: 'rgba(2, 6, 23, 0.5)',
    padding: 14,
    borderRadius: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  sessionTitle: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 2,
  },
  sessionDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sessionDetailKey: {
    color: '#64748b',
    fontSize: 11,
  },
  sessionDetailVal: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '700',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  logoutButtonText: {
    color: '#fca5a5',
    fontSize: 13,
    fontWeight: '700',
  },
});
