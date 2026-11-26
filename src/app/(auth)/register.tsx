import { GlassView } from 'expo-glass-effect';
import { useEffect, useState, useCallback } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '@/shared/components/ui/themed-text';
import { ThemedView } from '@/shared/components/ui/themed-view';
import { Spacing, Radius, Glass, Colors, Shadow, BottomTabInset } from '@/shared/constants/theme';
import { authApi } from '@/shared/api/client';
import { saveTokens } from '@/shared/session/storage';
import { useRouter } from 'expo-router';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [animate] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(animate, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRegister = useCallback(async () => {
    setError('');
    if (!name.trim()) {
      setError('Nama wajib diisi');
      return;
    }
    if (!email.trim()) {
      setError('Email wajib diisi');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Format email tidak valid');
      return;
    }
    if (!password) {
      setError('Password wajib diisi');
      return;
    }
    if (password.length < 8) {
      setError('Password minimal 8 karakter');
      return;
    }
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password harus mengandung huruf dan angka');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.register({
        email: email.trim(),
        name: name.trim(),
        password,
        timezone: 'Asia/Jakarta',
      });
      const { access_token, refresh_token, expires_in } = response.data ?? {};
      if (access_token && refresh_token && expires_in) {
        await saveTokens(access_token, refresh_token, expires_in);
        router.replace('/');
      } else {
        setError('Registrasi gagal, coba lagi');
      }
    } catch (err: unknown) {
      console.error('Register error detail:', err);
      if (err instanceof Error && (err as { code?: string; status?: number; details?: unknown }).code) {
        const apiErr = err as { code?: string; status?: number; message?: string; details?: { field: string; message: string }[] };
        if (apiErr.status === 409 || apiErr.code === 'CONFLICT') {
          setError('Email sudah terdaftar');
        } else if (apiErr.status === 422 || apiErr.code === 'VALIDATION_ERROR') {
          setError(apiErr.details?.[0]?.message || 'Data tidak valid');
        } else {
          setError(apiErr.message || 'Terjadi kesalahan');
        }
      } else if (err instanceof Error) {
        setError(err.message || 'Terjadi kesalahan');
      } else {
        setError('Terjadi kesalahan jaringan');
      }
    } finally {
      setSubmitting(false);
    }
  }, [name, email, password, confirmPassword, router]);

  return (
    <ThemedView style={styles.container} type="background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoiding}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={[
              styles.fadeContainer,
              { opacity: animate, transform: [{ translateY: animate.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] },
            ]}
          >
            <View style={styles.brandContainer}>
              <ThemedView type="backgroundElement" style={styles.logoBadge}>
                <ThemedText type="title" style={styles.logoText} themeColor="text">
                  CF
                </ThemedText>
              </ThemedView>
              <ThemedText type="title" style={styles.appTitle} themeColor="text">
                Cashflow
              </ThemedText>
              <ThemedText type="small" style={styles.appSubtitle} themeColor="textSecondary">
                Buat akun baru untuk memulai
              </ThemedText>
            </View>

            <GlassView style={styles.glassCard}>
              <View style={styles.cardContent}>
                <ThemedText type="subtitle" style={styles.cardTitle} themeColor="text">
                  Daftar akun
                </ThemedText>
                <ThemedText type="small" style={styles.cardSubtitle} themeColor="textSecondary">
                  Isi data diri Anda untuk memulai mencatat keuangan
                </ThemedText>

                {Boolean(error) && (
                  <View style={styles.errorRow}>
                    <ThemedText type="small" style={styles.errorText} themeColor="text">
                      {error}
                    </ThemedText>
                  </View>
                )}

                <View style={styles.inputGroup}>
                  <ThemedText type="smallBold" style={styles.inputLabel} themeColor="text">
                    Nama lengkap
                  </ThemedText>
                  <TextInput
                    style={styles.input}
                    placeholder="Raka Pratama"
                    placeholderTextColor="#94A3B8"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    autoComplete="name"
                    returnKeyType="next"
                    onSubmitEditing={() => null}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText type="smallBold" style={styles.inputLabel} themeColor="text">
                    Email
                  </ThemedText>
                  <TextInput
                    style={styles.input}
                    placeholder="email@example.com"
                    placeholderTextColor="#94A3B8"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    returnKeyType="next"
                    onSubmitEditing={() => null}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText type="smallBold" style={styles.inputLabel} themeColor="text">
                    Password
                  </ThemedText>
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor="#94A3B8"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoComplete="new-password"
                    returnKeyType="next"
                    onSubmitEditing={() => null}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText type="smallBold" style={styles.inputLabel} themeColor="text">
                    Konfirmasi Password
                  </ThemedText>
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor="#94A3B8"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    autoComplete="new-password"
                    returnKeyType="go"
                    onSubmitEditing={handleRegister}
                  />
                </View>

                <TouchableOpacity
                  style={styles.registerButton}
                  disabled={submitting}
                  onPress={handleRegister}
                  activeOpacity={0.8}
                >
                  <Animated.View style={[styles.buttonContent, { opacity: animate }]}>
                    {submitting ? (
                      <ThemedText type="smallBold" style={styles.buttonText} themeColor="text">
                        Membuat akun…
                      </ThemedText>
                    ) : (
                      <ThemedText type="smallBold" style={styles.buttonText} themeColor="text">
                        Daftar
                      </ThemedText>
                    )}
                  </Animated.View>
                </TouchableOpacity>

                <View style={styles.divider}>
                  <ThemedText type="small" style={styles.dividerText} themeColor="textSecondary">
                    atau
                  </ThemedText>
                </View>

                <TouchableOpacity
                  style={styles.loginLink}
                  onPress={() => router.push('/(auth)/login')}
                  activeOpacity={0.8}
                >
                  <ThemedText type="smallBold" style={styles.loginText} themeColor="brand">
                    Sudah punya akun? Masuk
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </GlassView>

            <View style={styles.spacer} />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.six,
    paddingBottom: BottomTabInset + Spacing.six,
  },
  fadeContainer: {
    alignItems: 'center',
    flex: 1,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: Spacing.five,
  },
  logoBadge: {
    width: Spacing.six,
    height: Spacing.six,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.three,
    ...Shadow.md,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700',
  },
  appTitle: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: Spacing.one,
  },
  appSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  glassCard: {
    width: '100%',
    borderRadius: Radius.lg,
    padding: Spacing.five,
    ...Glass.light,
    ...Shadow.lg,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: Spacing.one,
  },
  cardSubtitle: {
    fontSize: 14,
    marginBottom: Spacing.five,
  },
  errorRow: {
    marginBottom: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.danger ?? '#EF4444',
    ...Shadow.sm,
  },
  errorText: {
    color: Colors.light.danger ?? '#EF4444',
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: Spacing.three,
  },
  inputLabel: {
    marginBottom: Spacing.two,
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderWidth: 1,
    borderColor: Glass.light.borderColor,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 15,
    color: Colors.light.text,
    minHeight: 52,
    ...Shadow.sm,
  },
  registerButton: {
    backgroundColor: Colors.light.brand,
    borderRadius: Radius.md,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.one,
    minHeight: 52,
    ...Shadow.md,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.four,
    gap: Spacing.three,
  },
  dividerText: {
    fontSize: 13,
  },
  loginLink: {
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  loginText: {
    color: Colors.light.brand,
    fontSize: 14,
    fontWeight: '700',
  },
  spacer: {
    height: Spacing.three,
  },
});
