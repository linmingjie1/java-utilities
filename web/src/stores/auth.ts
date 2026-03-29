import { create } from 'zustand';

export interface SessionUser {
  id: number;
  username: string;
  email: string;
  phone: string;
  nickname: string;
  status: number;
  roles: string[];
  permissions: string[];
}

interface AuthState {
  accessToken: string;
  refreshToken: string;
  user: SessionUser | null;
  permissions: string[];
  roles: string[];
  setSession: (payload: {
    accessToken: string;
    refreshToken: string;
    user: SessionUser;
    permissions: string[];
    roles: string[];
  }) => void;
  clearSession: () => void;
}

const STORAGE_KEY = 'building-admin-session';

function readStorage() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as Pick<AuthState, 'accessToken' | 'refreshToken' | 'user' | 'permissions' | 'roles'>;
  } catch {
    return null;
  }
}

const initial = typeof window !== 'undefined' ? readStorage() : null;

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: initial?.accessToken ?? '',
  refreshToken: initial?.refreshToken ?? '',
  user: initial?.user ?? null,
  permissions: initial?.permissions ?? [],
  roles: initial?.roles ?? [],
  setSession: ({ accessToken, refreshToken, user, permissions, roles }) => {
    const nextState = { accessToken, refreshToken, user, permissions, roles };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    set(nextState);
  },
  clearSession: () => {
    window.localStorage.removeItem(STORAGE_KEY);
    set({
      accessToken: '',
      refreshToken: '',
      user: null,
      permissions: [],
      roles: [],
    });
  },
}));
