import React, {useMemo} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useTranslation} from 'react-i18next';

import type {RootStackParamList} from './types';
import {useAppStore} from '@app/providers/store';
import {PhoneScreen} from '@features/auth/screens/PhoneScreen';
import {RoleScreen} from '@features/auth/screens/RoleScreen';
import {SmsScreen} from '@features/auth/screens/SmsScreen';
import {RegistrationScreen} from '@features/registration/screens/RegistrationScreen';
import {ProfileScreen} from '@features/profile/screens/ProfileScreen';
import {LanguageToggle} from '@shared/ui/LanguageToggle';
import {theme} from '@app/providers/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

const renderHeaderRight = () => <LanguageToggle />;

export const RootNavigator: React.FC = () => {
  const {t} = useTranslation();
  const profile = useAppStore(s => s.profile);
  const draft = useAppStore(s => s.draft);
  const phoneVerified = useAppStore(s => s.phoneVerified);

  const initialRouteName = useMemo<keyof RootStackParamList>(() => {
    if (profile) {
      return 'Profile';
    }
    if (draft && phoneVerified) {
      return 'Registration';
    }
    return 'Phone';
  }, [profile, draft, phoneVerified]);

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{
          headerStyle: {backgroundColor: theme.colors.background},
          headerTintColor: theme.colors.text,
          headerTitleStyle: {fontSize: theme.font.lg},
          headerRight: renderHeaderRight,
          animation: 'slide_from_right',
        }}>
        <Stack.Screen
          name="Phone"
          component={PhoneScreen}
          options={{title: t('phone.title')}}
        />
        <Stack.Screen
          name="Role"
          component={RoleScreen}
          options={{title: t('role.title')}}
        />
        <Stack.Screen
          name="Sms"
          component={SmsScreen}
          options={{title: t('sms.title')}}
        />
        <Stack.Screen
          name="Registration"
          component={RegistrationScreen}
          options={{
            title: t('registration.title'),
            headerBackVisible: false,
          }}
        />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{title: t('profile.title'), headerBackVisible: false}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
