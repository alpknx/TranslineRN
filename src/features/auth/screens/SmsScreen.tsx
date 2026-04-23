import React, {useCallback, useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {CommonActions} from '@react-navigation/native';

import type {ScreenProps} from '@app/navigation/types';
import {useAppStore} from '@app/providers/store';
import {Button} from '@shared/ui/Button';
import {OtpInput} from '@shared/ui/OtpInput';
import {ScreenContainer} from '@shared/ui/ScreenContainer';
import {theme} from '@app/providers/theme';
import {useCountdown} from '@shared/hooks/useCountdown';
import {formatPhoneForDisplay} from '@shared/lib/formatters';

const CORRECT_CODE = '123456';
const RESEND_SECONDS = 60;

export const SmsScreen: React.FC<ScreenProps<'Sms'>> = ({navigation}) => {
  const {t} = useTranslation();
  const phone = useAppStore(s => s.phone) ?? '';
  const resendAvailableAt = useAppStore(s => s.resendAvailableAt);
  const setResendAvailableAt = useAppStore(s => s.setResendAvailableAt);
  const setPhoneVerified = useAppStore(s => s.setPhoneVerified);

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (!resendAvailableAt || resendAvailableAt < Date.now()) {
      setResendAvailableAt(Date.now() + RESEND_SECONDS * 1000);
    }
  }, [resendAvailableAt, setResendAvailableAt]);

  const secondsLeft = useCountdown(resendAvailableAt);

  const handleVerify = useCallback(() => {
    if (code.length < 6) {
      setError(t('sms.errors.incomplete'));
      return;
    }
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      if (code === CORRECT_CODE) {
        setPhoneVerified(true);
        setResendAvailableAt(null);
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'Registration'}],
          }),
        );
      } else {
        setError(t('sms.errors.wrongCode'));
      }
    }, 800);
  }, [code, navigation, setPhoneVerified, setResendAvailableAt, t]);

  const handleResend = () => {
    setCode('');
    setError(null);
    setResendAvailableAt(Date.now() + RESEND_SECONDS * 1000);
  };

  const canResend = secondsLeft === 0;

  return (
    <ScreenContainer
      footer={
        <View>
          <Button
            title={t('common.continue')}
            onPress={handleVerify}
            disabled={code.length < 6}
            loading={verifying}
          />
          <View style={styles.resendRow}>
            <Button
              title={
                canResend
                  ? t('sms.resend')
                  : t('sms.resendIn', {seconds: secondsLeft})
              }
              onPress={handleResend}
              disabled={!canResend}
              variant="ghost"
            />
          </View>
        </View>
      }>
      <View style={styles.hero}>
        <Text style={styles.heading}>{t('sms.title')}</Text>
        <Text style={styles.subheading}>
          {t('sms.subtitle', {phone: formatPhoneForDisplay(phone)})}
        </Text>
      </View>
      <OtpInput
        value={code}
        onChange={v => {
          setError(null);
          setCode(v);
        }}
        hasError={!!error}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  hero: {
    marginBottom: theme.spacing.xl,
  },
  heading: {
    fontSize: theme.font.xl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  subheading: {
    fontSize: theme.font.sm,
    color: theme.colors.textMuted,
  },
  error: {
    marginTop: theme.spacing.md,
    color: theme.colors.danger,
    fontSize: theme.font.sm,
    textAlign: 'center',
  },
  resendRow: {
    marginTop: theme.spacing.sm,
  },
});
