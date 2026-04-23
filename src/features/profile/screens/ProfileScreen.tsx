import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';

import type {ScreenProps} from '@app/navigation/types';
import {useAppStore} from '@app/providers/store';
import {Button} from '@shared/ui/Button';
import {ScreenContainer} from '@shared/ui/ScreenContainer';
import {theme} from '@app/providers/theme';
import {
  formatDateForDisplay,
  formatPhoneForDisplay,
} from '@shared/lib/formatters';
import type {Language} from '@entities/user/types';

interface RowProps {
  label: string;
  value?: string;
}

const Row: React.FC<RowProps> = ({label, value}) => {
  if (!value) {
    return null;
  }
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
};

export const ProfileScreen: React.FC<ScreenProps<'Profile'>> = ({
  navigation,
}) => {
  const {t, i18n} = useTranslation();
  const profile = useAppStore(s => s.profile);
  const reset = useAppStore(s => s.reset);
  const lang = i18n.language as Language;

  if (!profile) {
    return (
      <ScreenContainer>
        <Text style={styles.emptyText}>—</Text>
      </ScreenContainer>
    );
  }

  const handleEdit = () => {
    navigation.navigate('Registration', {edit: true});
  };

  const handleLogout = () => {
    reset();
    navigation.reset({index: 0, routes: [{name: 'Phone'}]});
  };

  return (
    <ScreenContainer
      footer={
        <View style={styles.footerRow}>
          <View style={styles.footerFlex}>
            <Button
              title={t('common.logout')}
              onPress={handleLogout}
              variant="ghost"
            />
          </View>
          <View style={styles.footerFlex}>
            <Button title={t('common.edit')} onPress={handleEdit} />
          </View>
        </View>
      }>
      <Text style={styles.heading}>{profile.fullName}</Text>
      <Text style={styles.subheading}>
        {t('profile.role')}: {t(`profile.roles.${profile.role}`)}
      </Text>

      <View style={styles.section}>
        <Row
          label={t('registration.fields.phone')}
          value={formatPhoneForDisplay(profile.phone)}
        />
        <Row
          label={t('registration.fields.dateOfBirth')}
          value={formatDateForDisplay(profile.dateOfBirth, lang)}
        />
        <Row
          label={t('registration.fields.citizenship')}
          value={t(`citizenship.${profile.citizenship}`)}
        />
        <Row
          label={t('registration.fields.iin')}
          value={profile.iin}
        />
      </View>

      <View style={styles.section}>
        <Row
          label={t('registration.fields.idSeriesNumber')}
          value={profile.idSeriesNumber}
        />
        <Row
          label={t('registration.fields.idIssueDate')}
          value={formatDateForDisplay(profile.idIssueDate, lang)}
        />
        <Row
          label={t('registration.fields.idIssuedBy')}
          value={profile.idIssuedBy}
        />
      </View>

      {profile.role === 'carrier' ? (
        <View style={styles.section}>
          <Row
            label={t('registration.fields.licenseNumber')}
            value={profile.licenseNumber}
          />
          <Row
            label={t('registration.fields.licenseCategory')}
            value={
              profile.licenseCategory
                ? t(`licenseCategory.${profile.licenseCategory}`)
                : undefined
            }
          />
          <Row
            label={t('registration.fields.licenseIssueDate')}
            value={
              profile.licenseIssueDate
                ? formatDateForDisplay(profile.licenseIssueDate, lang)
                : undefined
            }
          />
        </View>
      ) : null}

      <View style={styles.section}>
        <Row
          label={t('profile.createdAt')}
          value={formatDateForDisplay(profile.createdAt, lang)}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  heading: {
    fontSize: theme.font.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subheading: {
    fontSize: theme.font.md,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xl,
  },
  section: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  row: {
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  rowLabel: {
    fontSize: theme.font.xs,
    color: theme.colors.textMuted,
    marginBottom: 2,
  },
  rowValue: {
    fontSize: theme.font.md,
    color: theme.colors.text,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textMuted,
  },
  footerRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  footerFlex: {
    flex: 1,
  },
});
