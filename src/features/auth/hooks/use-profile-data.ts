import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { ApiErrorClass, authApi, userApi } from '@/shared/api/client';
import type { User } from '@/shared/api/types';
import type { FeedbackMessage } from '@/shared/components/ui/feedback-banner';
import { clearTokens, getRefreshToken } from '@/shared/session/storage';

export function useProfileData() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [name, setName] = useState('');
  const [timezone, setTimezone] = useState('Asia/Jakarta');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<FeedbackMessage | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<FeedbackMessage | null>(null);

  const [loggingOut, setLoggingOut] = useState(false);

  const loadProfile = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const res = await userApi.me();
      if (res.data) {
        setUser(res.data);
        setName(res.data.name);
        setTimezone(res.data.timezone || 'Asia/Jakarta');
      }
    } catch {
      // ignore if unauthenticated
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const saveProfile = async () => {
    setProfileMsg(null);
    const trimmedName = name.trim();
    if (!trimmedName) {
      setProfileMsg({ type: 'error', text: 'Nama lengkap wajib diisi' });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await userApi.update({ name: trimmedName, timezone });
      if (res.data) {
        setUser(res.data);
        setName(res.data.name);
        setTimezone(res.data.timezone);
      }
      setProfileMsg({ type: 'success', text: 'Profil berhasil diperbarui' });
    } catch (err) {
      if (err instanceof ApiErrorClass) {
        setProfileMsg({
          type: 'error',
          text: err.details?.[0]?.message || err.message || 'Gagal memperbarui profil',
        });
      } else {
        setProfileMsg({
          type: 'error',
          text: err instanceof Error ? err.message : 'Gagal memperbarui profil',
        });
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async () => {
    setPasswordMsg(null);
    if (!currentPassword) {
      setPasswordMsg({ type: 'error', text: 'Password saat ini wajib diisi' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'Password baru minimal 8 karakter' });
      return;
    }
    if (!/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordMsg({
        type: 'error',
        text: 'Password baru harus mengandung huruf dan angka',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Konfirmasi password baru tidak cocok' });
      return;
    }

    setSavingPassword(true);
    try {
      await userApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg({
        type: 'success',
        text: 'Password berhasil diubah. Sesi perangkat lain telah dicabut.',
      });
    } catch (err) {
      if (err instanceof ApiErrorClass) {
        if (err.status === 401 || err.code === 'UNAUTHORIZED') {
          setPasswordMsg({ type: 'error', text: 'Password saat ini tidak sesuai' });
        } else {
          setPasswordMsg({
            type: 'error',
            text: err.details?.[0]?.message || err.message || 'Gagal mengubah password',
          });
        }
      } else {
        setPasswordMsg({
          type: 'error',
          text: err instanceof Error ? err.message : 'Gagal mengubah password',
        });
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const logout = useCallback(async () => {
    setLoggingOut(true);
    try {
      const refreshToken = await getRefreshToken();
      if (refreshToken) {
        await authApi.logout({ refresh_token: refreshToken });
      }
    } catch {
      // tetap hapus token lokal meski API gagal
    } finally {
      await clearTokens();
      setLoggingOut(false);
      router.replace('/(auth)/login');
    }
  }, [router]);

  return {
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
  };
}
