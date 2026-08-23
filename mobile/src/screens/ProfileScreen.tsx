import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { UserProfile, updateUserProfile } from '../lib/api';
import { useTheme } from '../lib/ThemeContext';

interface ProfileScreenProps {
  currentUser: UserProfile | null;
  onLogout: () => void;
  onProfileUpdated?: (patch: Partial<UserProfile>) => void;
}

export default function ProfileScreen({ currentUser, onLogout }: ProfileScreenProps) {
  const { theme, colors, toggleTheme } = useTheme();

  const [upiId, setUpiId] = useState(currentUser?.upiId || 'parth@upi');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [isEditingUpi, setIsEditingUpi] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [safetyShareEnabled, setSafetyShareEnabled] = useState(true);

  const handleSaveUpi = () => {
    if (!upiId.trim().includes('@')) {
      Alert.alert('Invalid UPI ID', 'Please enter a valid UPI address (e.g. user@upi)');
      return;
    }
    setIsEditingUpi(false);
    Alert.alert('UPI Saved', `Updated payment ID to ${upiId}`);
  };

  const handleSaveProfile = async () => {
    if (!currentUser || !currentUser.userId) {
      Alert.alert('Not Connected', 'Cannot save profile while offline or unauthenticated.');
      return;
    }

    const payload: any = { phoneNumber: phone, upiId };
    const res = await updateUserProfile(currentUser.userId, payload);
    if (res.success) {
      Alert.alert('Profile Saved', 'Your profile has been updated on the server.');
      if (typeof onProfileUpdated === 'function') {
        onProfileUpdated({ phone, upiId });
      }
    } else {
      Alert.alert('Save Failed', res.message || 'Unable to update profile.');
    }
  };

  const handleLogoutPrompt = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of SplitGo?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: onLogout },
    ]);
  };

  const initialLetter = currentUser?.displayName
    ? currentUser.displayName.charAt(0).toUpperCase()
    : 'S';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bgPrimary }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Info Card */}
      <View style={[styles.profileCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <View style={[styles.avatarLargeBox, { backgroundColor: colors.accent }]}>
          <Text style={styles.avatarLargeText}>{initialLetter}</Text>
          {currentUser?.isStudentVerified && (
            <View style={[styles.verifiedFloatingIcon, { backgroundColor: colors.bgPrimary }]}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            </View>
          )}
        </View>

        <View style={styles.profileNameCol}>
          <View style={styles.nameBadgeRow}>
            <Text style={[styles.profileDisplayName, { color: colors.textPrimary }]}>
              {currentUser?.displayName || 'Student Rider'}
            </Text>
            {currentUser?.isStudentVerified && (
              <View style={[styles.verifiedTag, { backgroundColor: colors.badgeBg, borderColor: colors.border }]}>
                <Ionicons name="shield-checkmark" size={12} color={colors.accent} />
                <Text style={[styles.verifiedTagText, { color: colors.accent }]}>VERIFIED</Text>
              </View>
            )}
          </View>
          <Text style={[styles.profileEmailText, { color: colors.textSecondary }]}>
            {currentUser?.email || 'student@campus.edu'}
          </Text>
          <Text style={[styles.collegeNameText, { color: colors.textMuted }]}> 
            {currentUser?.collegeName || ''}
          </Text>
          <View style={{ marginTop: 6 }}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary, fontSize: 12 }]}>Phone</Text>
            <TextInput
              style={[styles.textInputSmall, { color: colors.textPrimary, borderColor: colors.border }]}
              value={phone}
              onChangeText={setPhone}
              placeholder='+91 98765 43210'
              placeholderTextColor={colors.textMuted}
              keyboardType='phone-pad'
            />
          </View>
        </View>
      </View>

      {/* Ride Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={[styles.statIconCircle, { backgroundColor: colors.badgeBg }]}>
            <Ionicons name="car-outline" size={20} color={colors.accent} />
          </View>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>12</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Rides Shared</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={[styles.statIconCircle, { backgroundColor: '#dcfce7' }]}>
            <Ionicons name="cash-outline" size={20} color="#16a34a" />
          </View>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>₹ 840</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Saved Total</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={[styles.statIconCircle, { backgroundColor: '#fef3c7' }]}>
            <Ionicons name="star" size={18} color="#d97706" />
          </View>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>4.9</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Rider Rating</Text>
        </View>
      </View>

      {/* Section: App Theme & Appearance Switcher */}
      <View style={[styles.sectionCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <View style={styles.sectionIconTitleRow}>
          <Ionicons name={theme === 'dark' ? 'moon' : 'sunny'} size={18} color={colors.accent} />
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>App Appearance</Text>
        </View>
        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingName, { color: colors.textPrimary }]}>Light & Dark Mode</Text>
            <Text style={[styles.settingSub, { color: colors.textMuted }]}>
              Currently set to {theme === 'light' ? 'Light Mode (Default)' : 'Dark Mode'}
            </Text>
          </View>
          <Switch
            value={theme === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ false: '#cbd5e1', true: colors.accent }}
            thumbColor={theme === 'dark' ? '#ffffff' : '#f8fafc'}
          />
        </View>
      </View>

      {/* Section: Payments & UPI */}
      <View style={[styles.sectionCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <View style={styles.sectionCardHeader}>
          <View style={styles.sectionIconTitleRow}>
            <MaterialCommunityIcons name="qrcode-scan" size={18} color={colors.accent} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Settlements & UPI</Text>
          </View>
          <TouchableOpacity onPress={() => setIsEditingUpi(!isEditingUpi)}>
            <Text style={[styles.editLink, { color: colors.accent }]}>
              {isEditingUpi ? 'Cancel' : 'Edit UPI'}
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
          Your UPI ID is shared with co-riders to easily split Uber/Ola fares.
        </Text>

        {isEditingUpi ? (
          <View style={styles.upiInputRow}>
            <TextInput
              style={[styles.upiInput, { backgroundColor: colors.inputBg, color: colors.textPrimary, borderColor: colors.border }]}
              value={upiId}
              onChangeText={setUpiId}
              placeholder="e.g. yourname@okicici"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
            />
            <TouchableOpacity style={[styles.saveUpiBtn, { backgroundColor: colors.accent }]} onPress={handleSaveUpi}>
              <Text style={styles.saveUpiBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.upiDisplayRow, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
            <Text style={[styles.upiDisplayText, { color: colors.accent }]}>{upiId}</Text>
            <View style={styles.upiReadyPill}>
              <Ionicons name="checkmark-circle" size={14} color={colors.success} />
              <Text style={[styles.upiReadyText, { color: colors.success }]}>Ready for Split</Text>
            </View>
          </View>
        )}
      </View>

      {/* Section: Safety & Verification */}
      <View style={[styles.sectionCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <View style={styles.sectionIconTitleRow}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.success} />
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Campus Safety & Verification</Text>
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingName, { color: colors.textPrimary }]}>Student Email Verification</Text>
            <Text style={[styles.settingSub, { color: colors.textMuted }]}>
              Verified via campus OTP domain check
            </Text>
          </View>
          <Ionicons name="checkmark-circle-sharp" size={20} color={colors.success} />
        </View>

        <View style={styles.settingDivider} />

        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingName, { color: colors.textPrimary }]}>Live Ride Status Sharing</Text>
            <Text style={[styles.settingSub, { color: colors.textMuted }]}>Share live trip status with emergency contacts</Text>
          </View>
          <Switch
            value={safetyShareEnabled}
            onValueChange={setSafetyShareEnabled}
            trackColor={{ false: '#cbd5e1', true: colors.accent }}
            thumbColor={safetyShareEnabled ? '#ffffff' : '#f8fafc'}
          />
        </View>

        <View style={styles.settingDivider} />

        {/* Emergency SOS Contact Display */}
        {currentUser?.emergencyContact && (
          <>
            <View style={styles.settingRow}>
              <View style={styles.settingTextCol}>
                <Text style={[styles.settingName, { color: '#ef4444' }]}>
                  Primary SOS Contact: {currentUser.emergencyContact.name} ({currentUser.emergencyContact.relation})
                </Text>
                <Text style={[styles.settingSub, { color: colors.textSecondary }]}>
                  Phone: {currentUser.emergencyContact.phone}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.sosButton, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}
                onPress={() =>
                  Alert.alert(
                    'SOS Emergency Alert',
                    `Triggering emergency alert to ${currentUser.emergencyContact?.name} (${currentUser.emergencyContact?.phone}) and Campus Helpline.`
                  )
                }
              >
                <Text style={styles.sosButtonText}>Test SOS</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.settingDivider} />
          </>
        )}

        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingName, { color: colors.textPrimary }]}>Campus Security SOS</Text>
            <Text style={[styles.settingSub, { color: colors.textMuted }]}>MIT-WPU Campus Security: +91 20 2543 1795</Text>
          </View>
          <TouchableOpacity
            style={styles.sosButton}
            onPress={() => Alert.alert('Campus Helpline', 'MIT-WPU Security Desk: 020-25431795')}
          >
            <Text style={styles.sosButtonText}>Helpline</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Section: App Preferences */}
      <View style={[styles.sectionCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <View style={styles.sectionIconTitleRow}>
          <Ionicons name="settings-outline" size={18} color={colors.accent} />
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Preferences</Text>
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={[styles.settingName, { color: colors.textPrimary }]}>Ride & Chat Notifications</Text>
            <Text style={[styles.settingSub, { color: colors.textMuted }]}>Instant alerts when co-riders message or join</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#cbd5e1', true: colors.accent }}
            thumbColor={notificationsEnabled ? '#ffffff' : '#f8fafc'}
          />
        </View>
      </View>

      {/* Log Out Button */}
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.logoutButton}
        onPress={handleLogoutPrompt}
      >
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutButtonText}>Log Out of Account</Text>
      </TouchableOpacity>

      <Text style={[styles.appVersionText, { color: colors.textMuted }]}>
        SplitGo v0.0.1 • Campus Edition • Made for Students
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 18,
    gap: 16,
    paddingBottom: 40,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    elevation: 2,
  },
  avatarLargeBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    elevation: 4,
  },
  avatarLargeText: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '900',
  },
  verifiedFloatingIcon: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    borderRadius: 10,
  },
  profileNameCol: {
    flex: 1,
    gap: 3,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  profileDisplayName: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  verifiedTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  profileEmailText: {
    fontSize: 13,
  },
  collegeNameText: {
    fontSize: 11,
    fontWeight: '500',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
  },
  statIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionCard: {
    borderRadius: 20,
    padding: 16,
    gap: 12,
    borderWidth: 1,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionIconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  editLink: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: 11,
    lineHeight: 16,
  },
  upiDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  upiDisplayText: {
    fontSize: 14,
    fontWeight: '700',
  },
  upiReadyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  upiReadyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  upiInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  upiInput: {
    flex: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    borderWidth: 1,
  },
  saveUpiBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveUpiBtnText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  settingTextCol: {
    flex: 1,
    gap: 2,
  },
  settingName: {
    fontSize: 13,
    fontWeight: '700',
  },
  settingSub: {
    fontSize: 11,
  },
  settingDivider: {
    height: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
  },
  sosButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  sosButtonText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '700',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginTop: 4,
  },
  logoutButtonText: {
    color: '#ef4444',
    fontSize: 15,
    fontWeight: '800',
  },
  appVersionText: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
});