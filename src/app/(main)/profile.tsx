import { SymbolView } from 'expo-symbols';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileAccountForm } from '@/features/profile/components/profile-account-form';
import { ProfileHeroCard } from '@/features/profile/components/profile-hero-card';
import { ProfilePasswordForm } from '@/features/profile/components/profile-password-form';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { ThemedView } from '@/shared/components/ui/themed-view';
import {
  BottomTabInset,
  Colors,
  MaxContentWidth,
  Radius,
  Spacing,
} from '@/shared/constants/theme';
import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { useProfileData } from '@/features/auth/hooks/use-profile-data';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const {
    user,
    loading,
    refreshing,
    name,
    timezone,
    savingProfile,
    profileMsg,
    currentPassword,
    newPassword,
    confirmPassword,
    savingPassword,
    passwordMsg,
    loggingOut,
    setName,
    setTimezone,
    setCurrentPassword,
    setNewPassword,
    setConfirmPassword,
    loadProfile,
    saveProfile,
    changePassword,
    logout,
  } = useProfileData();

  return (
    <ThemedView type="background" style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.screen}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: insets.top + Spacing.three,
              paddingBottom: insets.bottom + BottomTabInset + Spacing.four,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadProfile(true)}
              tintColor={colors.text}
            />
          }
        >
          <Animated.View entering={FadeInDown.duration(300)} style={styles.inner}>
            <View>
              <ThemedText style={[styles.title, { color: colors.text }]}>Profil</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Kelola informasi akun dan keamanan Anda
              </ThemedText>
            </View>

            <ProfileHeroCard user={user} loading={loading} />

            <ProfileAccountForm
              name={name}
              timezone={timezone}
              saving={savingProfile}
              feedback={profileMsg}
              onChangeName={setName}
              onChangeTimezone={setTimezone}
              onSave={saveProfile}
            />

            <ProfilePasswordForm
              currentPassword={currentPassword}
              newPassword={newPassword}
              confirmPassword={confirmPassword}
              saving={savingPassword}
              feedback={passwordMsg}
              onChangeCurrentPassword={setCurrentPassword}
              onChangeNewPassword={setNewPassword}
              onChangeConfirmPassword={setConfirmPassword}
              onSubmit={changePassword}
            />

            <Pressable
              onPress={logout}
              disabled={loggingOut}
              style={({ pressed }) => [
                styles.logoutBtn,
                {
                  borderColor: colors.danger,
                  backgroundColor:
                    scheme === 'dark' ? 'rgba(248, 113, 113, 0.12)' : 'rgba(239, 68, 68, 0.08)',
                },
                pressed && { opacity: 0.75 },
              ]}
            >
              <SymbolView
                name={{
                  ios: 'rectangle.portrait.and.arrow.right',
                  android: 'logout',
                  web: 'logout',
                }}
                size={18}
                tintColor={colors.danger}
              />
              <ThemedText style={[styles.logoutText, { color: colors.danger }]}>
                {loggingOut ? 'Keluar…' : 'Keluar dari akun'}
              </ThemedText>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: Spacing.three + 4, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.four },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.5 },
  logoutBtn: {
    minHeight: 50,
    borderRadius: Radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
