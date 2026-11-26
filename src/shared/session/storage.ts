import {
  clearStoredToken as apiClearStoredToken,
  setStoredToken as apiSetStoredToken,
} from '@/shared/api/client';
import { deleteStorageItem, getStorageItem, setStorageItem } from './kv-storage';

const TOKEN_KEY = 'cashflow_access_token';
const REFRESH_TOKEN_KEY = 'cashflow_refresh_token';
const EXPIRY_KEY = 'cashflow_token_expiry';

export async function saveTokens(accessToken: string, refreshToken: string, expiresIn: number) {
  const expiry = Date.now() + expiresIn * 1000;
  await setStorageItem(TOKEN_KEY, accessToken);
  await setStorageItem(REFRESH_TOKEN_KEY, refreshToken);
  await setStorageItem(EXPIRY_KEY, String(expiry));
  await apiSetStoredToken(accessToken);
}

export async function getAccessToken(): Promise<string | null> {
  const token = await getStorageItem(TOKEN_KEY);
  const expiry = await getStorageItem(EXPIRY_KEY);

  if (!token || !expiry) return null;
  if (Date.now() >= parseInt(expiry, 10)) {
    await clearTokens();
    return null;
  }

  return token;
}

export async function getRefreshToken(): Promise<string | null> {
  return getStorageItem(REFRESH_TOKEN_KEY);
}

export async function clearTokens() {
  await deleteStorageItem(TOKEN_KEY);
  await deleteStorageItem(REFRESH_TOKEN_KEY);
  await deleteStorageItem(EXPIRY_KEY);
  await apiClearStoredToken();
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getAccessToken();
  return token !== null;
}
