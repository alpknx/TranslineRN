import React, {useCallback, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {MaskedTextInput} from 'react-native-mask-text';
import {useTranslation} from 'react-i18next';

import type {ScreenProps} from '@app/navigation/types';
import {useAppStore} from '@app/providers/store';
import {Button} from '@shared/ui/Button';
import {ScreenContainer} from '@shared/ui/ScreenContainer';
import {theme} from '@app/providers/theme';
import {isValidPhone} from '@shared/lib/formatters';

const PHONE_MASK = '+7 (999) 999-99-99';

export const PhoneScreen: React.FC<ScreenProps<'Phone'>> = ({navigation}) => {
  const {t} = useTranslation();
  const storedPhone = useAppStore(s => s.phone);
  const setPhone = useAppStore(s => s.setPhone);
  const setPhoneVerified = useAppStore(s => s.setPhoneVerified);

  const [unmasked, setUnmasked] = useState(storedPhone ?? '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const valid = isValidPhone(unmasked);

  const handleChange = useCallback((_text: string, raw: string) => {
    setError(null);
    setUnmasked(raw);
  }, []);

  const handleSubmit = useCallback(() => {
    if (!valid) {
      setError(t('phone.errors.invalid'));
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPhone(unmasked);
      setPhoneVerified(false);
      navigation.navigate('Role');
    }, 1000);
  }, [valid, unmasked, setPhone, setPhoneVerified, navigation, t]);

  return (
    <ScreenContainer
      footer={
        <Button
          title={t('common.continue')}
          onPress={handleSubmit}
          disabled={!valid}
          loading={loading}
        />
      }>
      <View style={styles.hero}>
        <Text style={styles.heading}>{t('phone.title')}</Text>
        <Text style={styles.subheading}>{t('phone.subtitle')}</Text>
      </View>
      <Text style={styles.label}>{t('phone.label')}</Text>
      <MaskedTextInput
        mask={PHONE_MASK}
        keyboardType="phone-pad"
        placeholder={t('phone.placeholder')}
        placeholderTextColor={theme.colors.textMuted}
        defaultValue={storedPhone ?? ''}
        onChangeText={handleChange}
        style={[styles.input, error ? styles.inputError : null]}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  hero: {
    marginBottom: theme.spacing.xl,
  },
  heading: {
    fontSize: theme.font.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  subheading: {
    fontSize: theme.font.sm,
    color: theme.colors.textMuted,
  },
  label: {
    fontSize: theme.font.sm,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    fontSize: theme.font.lg,
    color: theme.colors.text,
    minHeight: 52,
    letterSpacing: 0.5,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  errorText: {
    marginTop: theme.spacing.xs,
    color: theme.colors.danger,
    fontSize: theme.font.xs,
  },
});
