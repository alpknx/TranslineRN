import type {NativeStackScreenProps} from '@react-navigation/native-stack';

export type RootStackParamList = {
  Phone: undefined;
  Role: undefined;
  Sms: undefined;
  Registration: {edit?: boolean} | undefined;
  Profile: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;
