import React, {useCallback, useEffect, useMemo, useRef} from 'react';
import {Alert, StyleSheet, Text, View} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useTranslation} from 'react-i18next';

import type {ScreenProps} from '@app/navigation/types';
import {useAppStore} from '@app/providers/store';
import {Button} from '@shared/ui/Button';
import {Input} from '@shared/ui/Input';
import {DateField} from '@shared/ui/DateField';
import {Select, type SelectOption} from '@shared/ui/Select';
import {ScreenContainer} from '@shared/ui/ScreenContainer';
import {theme} from '@app/providers/theme';
import {
  formatPhoneForDisplay,
  unmaskPhone,
} from '@shared/lib/formatters';
import {createRegistrationSchema} from '../model/schema';
import type {
  Citizenship,
  LicenseCategory,
  Profile,
  RegistrationForm,
  Role,
} from '@entities/user/types';

const CITIZENSHIPS: ReadonlyArray<Citizenship> = [
  'KZ',
  'RU',
  'BY',
  'UZ',
  'KG',
  'TJ',
  'OTHER',
];

const LICENSE_CATEGORIES: ReadonlyArray<LicenseCategory> = [
  'A',
  'B',
  'C',
  'D',
  'BE',
  'CE',
  'DE',
];

function buildDefaults(
  phone: string,
  draft: Partial<RegistrationForm> | null,
  profile: Profile | null,
): Partial<RegistrationForm> {
  const source = profile ?? draft ?? {};
  return {
    fullName: source.fullName ?? '',
    dateOfBirth: source.dateOfBirth ?? '',
    citizenship: source.citizenship ?? undefined,
    phone,
    iin: source.iin ?? '',
    idSeriesNumber: source.idSeriesNumber ?? '',
    idIssueDate: source.idIssueDate ?? '',
    idIssuedBy: source.idIssuedBy ?? '',
    licenseNumber: source.licenseNumber ?? '',
    licenseCategory: source.licenseCategory ?? undefined,
    licenseIssueDate: source.licenseIssueDate ?? '',
  };
}

export const RegistrationScreen: React.FC<ScreenProps<'Registration'>> = ({
  navigation,
}) => {
  const {t, i18n} = useTranslation();
  const phone = useAppStore(s => s.phone) ?? '';
  const role = useAppStore(s => s.role) ?? 'customer';
  const draft = useAppStore(s => s.draft);
  const profile = useAppStore(s => s.profile);
  const setDraft = useAppStore(s => s.setDraft);
  const setProfile = useAppStore(s => s.setProfile);

  const schema = useMemo(
    () => createRegistrationSchema(t, role as Role),
    // t is referentially stable in react-i18next v15; re-run when language changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language, role],
  );

  const defaults = useMemo(
    () => buildDefaults(phone, draft, profile),
    [phone, draft, profile],
  );

  const {
    control,
    handleSubmit,
    watch,
    formState: {errors, isValid, isSubmitting},
  } = useForm<RegistrationForm>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: defaults as RegistrationForm,
  });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const sub = watch(value => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(() => {
        setDraft(value as Partial<RegistrationForm>);
      }, 500);
    });
    return () => {
      sub.unsubscribe();
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [watch, setDraft]);

  const handleSaveDraft = useCallback(() => {
    const values = watch();
    setDraft(values as Partial<RegistrationForm>);
    Alert.alert(t('registration.draftSaved'));
  }, [watch, setDraft, t]);

  const onFinish = useCallback(
    (values: RegistrationForm) => {
      const completed: Profile = {
        role: role as Role,
        fullName: values.fullName,
        dateOfBirth: values.dateOfBirth,
        citizenship: values.citizenship as Citizenship,
        phone: unmaskPhone(values.phone),
        iin: values.iin,
        idSeriesNumber: values.idSeriesNumber,
        idIssueDate: values.idIssueDate,
        idIssuedBy: values.idIssuedBy,
        licenseNumber:
          role === 'carrier' ? values.licenseNumber : undefined,
        licenseCategory:
          role === 'carrier'
            ? (values.licenseCategory as LicenseCategory)
            : undefined,
        licenseIssueDate:
          role === 'carrier' ? values.licenseIssueDate : undefined,
        createdAt: new Date().toISOString(),
      };
      setProfile(completed);
      setDraft(null);
      navigation.reset({index: 0, routes: [{name: 'Profile'}]});
    },
    [role, setProfile, setDraft, navigation],
  );

  const citizenshipOptions = useMemo<SelectOption<Citizenship>[]>(
    () =>
      CITIZENSHIPS.map(code => ({
        value: code,
        label: t(`citizenship.${code}`),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language],
  );

  const categoryOptions = useMemo<SelectOption<LicenseCategory>[]>(
    () =>
      LICENSE_CATEGORIES.map(c => ({
        value: c,
        label: t(`licenseCategory.${c}`),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language],
  );

  const today = new Date();
  const minDob = new Date(today.getFullYear() - 65, today.getMonth(), today.getDate());
  const maxDob = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());

  return (
    <ScreenContainer
      footer={
        <View style={styles.footerRow}>
          <View style={styles.footerFlex}>
            <Button
              title={t('common.saveDraft')}
              onPress={handleSaveDraft}
              variant="ghost"
            />
          </View>
          <View style={styles.footerFlex}>
            <Button
              title={t('common.finish')}
              onPress={handleSubmit(onFinish)}
              disabled={!isValid || isSubmitting}
              loading={isSubmitting}
            />
          </View>
        </View>
      }>
      <Text style={styles.sectionTitle}>{t('registration.section.user')}</Text>

      <Controller
        control={control}
        name="fullName"
        render={({field: {value, onChange, onBlur}}) => (
          <Input
            label={t('registration.fields.fullName')}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            autoCapitalize="words"
            error={errors.fullName?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="dateOfBirth"
        render={({field: {value, onChange}}) => (
          <DateField
            label={t('registration.fields.dateOfBirth')}
            value={value}
            onChange={onChange}
            minimumDate={minDob}
            maximumDate={maxDob}
            error={errors.dateOfBirth?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="citizenship"
        render={({field: {value, onChange}}) => (
          <Select
            label={t('registration.fields.citizenship')}
            value={value as Citizenship | undefined}
            options={citizenshipOptions}
            onChange={onChange}
            error={errors.citizenship?.message}
          />
        )}
      />

      <Input
        label={t('registration.fields.phone')}
        value={formatPhoneForDisplay(phone)}
        readOnly
      />

      <Text style={styles.sectionTitle}>{t('registration.section.id')}</Text>

      <Controller
        control={control}
        name="iin"
        render={({field: {value, onChange, onBlur}}) => (
          <Input
            label={t('registration.fields.iin')}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            keyboardType="number-pad"
            maxLength={12}
            error={errors.iin?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="idSeriesNumber"
        render={({field: {value, onChange, onBlur}}) => (
          <Input
            label={t('registration.fields.idSeriesNumber')}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            autoCapitalize="characters"
            placeholder="AB1234567"
            error={errors.idSeriesNumber?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="idIssueDate"
        render={({field: {value, onChange}}) => (
          <DateField
            label={t('registration.fields.idIssueDate')}
            value={value}
            onChange={onChange}
            maximumDate={new Date()}
            error={errors.idIssueDate?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="idIssuedBy"
        render={({field: {value, onChange, onBlur}}) => (
          <Input
            label={t('registration.fields.idIssuedBy')}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.idIssuedBy?.message}
          />
        )}
      />

      {role === 'carrier' ? (
        <>
          <Text style={styles.sectionTitle}>
            {t('registration.section.carrier')}
          </Text>

          <Controller
            control={control}
            name="licenseNumber"
            render={({field: {value, onChange, onBlur}}) => (
              <Input
                label={t('registration.fields.licenseNumber')}
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="characters"
                error={errors.licenseNumber?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="licenseCategory"
            render={({field: {value, onChange}}) => (
              <Select
                label={t('registration.fields.licenseCategory')}
                value={value as LicenseCategory | undefined}
                options={categoryOptions}
                onChange={onChange}
                error={errors.licenseCategory?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="licenseIssueDate"
            render={({field: {value, onChange}}) => (
              <DateField
                label={t('registration.fields.licenseIssueDate')}
                value={value}
                onChange={onChange}
                maximumDate={new Date()}
                error={errors.licenseIssueDate?.message}
              />
            )}
          />
        </>
      ) : null}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: theme.font.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  footerFlex: {
    flex: 1,
  },
});
