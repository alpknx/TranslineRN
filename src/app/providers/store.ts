import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type {
  Language,
  Profile,
  RegistrationForm,
  Role,
} from '@entities/user/types';

export interface AppState {
  language: Language;
  phone: string | null;
  phoneVerified: boolean;
  role: Role | null;
  draft: Partial<RegistrationForm> | null;
  profile: Profile | null;
  resendAvailableAt: number | null;
  hydrated: boolean;

  setLanguage: (lang: Language) => void;
  setPhone: (phone: string) => void;
  setPhoneVerified: (verified: boolean) => void;
  setRole: (role: Role) => void;
  setDraft: (draft: Partial<RegistrationForm> | null) => void;
  setProfile: (profile: Profile | null) => void;
  setResendAvailableAt: (timestamp: number | null) => void;
  reset: () => void;
  setHydrated: (v: boolean) => void;
}

const initialState = {
  language: 'ru' as Language,
  phone: null,
  phoneVerified: false,
  role: null,
  draft: null,
  profile: null,
  resendAvailableAt: null,
  hydrated: false,
};

export const useAppStore = create<AppState>()(
  persist(
    set => ({
      ...initialState,
      setLanguage: lang => set({language: lang}),
      setPhone: phone => set({phone}),
      setPhoneVerified: phoneVerified => set({phoneVerified}),
      setRole: role => set({role}),
      setDraft: draft => set({draft}),
      setProfile: profile => set({profile}),
      setResendAvailableAt: resendAvailableAt => set({resendAvailableAt}),
      reset: () =>
        set({
          phone: null,
          phoneVerified: false,
          role: null,
          draft: null,
          profile: null,
          resendAvailableAt: null,
        }),
      setHydrated: v => set({hydrated: v}),
    }),
    {
      name: 'transline-app-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        language: state.language,
        phone: state.phone,
        phoneVerified: state.phoneVerified,
        role: state.role,
        draft: state.draft,
        profile: state.profile,
        resendAvailableAt: state.resendAvailableAt,
      }),
      onRehydrateStorage: () => state => {
        state?.setHydrated(true);
      },
    },
  ),
);
