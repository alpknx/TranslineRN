import React, {useCallback, useState} from 'react';
import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import {useTranslation} from 'react-i18next';

import {theme} from '@app/providers/theme';
import {formatDateForDisplay} from '@shared/lib/formatters';
import type {Language} from '@entities/user/types';

interface DateFieldProps {
  label?: string;
  value?: string;
  onChange: (iso: string) => void;
  error?: string;
  maximumDate?: Date;
  minimumDate?: Date;
}

export const DateField: React.FC<DateFieldProps> = ({
  label,
  value,
  onChange,
  error,
  maximumDate,
  minimumDate,
}) => {
  const {i18n, t} = useTranslation();
  const [showIos, setShowIos] = useState(false);

  const handleSelect = useCallback(
    (d: Date) => {
      const iso = d.toISOString().slice(0, 10);
      onChange(iso);
    },
    [onChange],
  );

  const open = useCallback(() => {
    const initial = value ? new Date(value) : new Date(2000, 0, 1);
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: initial,
        mode: 'date',
        maximumDate,
        minimumDate,
        onChange: (event, date) => {
          if (event.type === 'set' && date) {
            handleSelect(date);
          }
        },
      });
    } else {
      setShowIos(true);
    }
  }, [value, maximumDate, minimumDate, handleSelect]);

  const display = value
    ? formatDateForDisplay(value, i18n.language as Language)
    : t('placeholders.selectDate');

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={open}
        style={[styles.field, error ? styles.fieldError : null]}>
        <Text style={[styles.value, !value && styles.placeholder]}>
          {display}
        </Text>
      </Pressable>
      {showIos && Platform.OS === 'ios' ? (
        <DateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display="spinner"
          maximumDate={maximumDate}
          minimumDate={minimumDate}
          onChange={(event, date) => {
            setShowIos(false);
            if (event.type === 'set' && date) {
              handleSelect(date);
            }
          }}
        />
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: theme.font.sm,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xs,
  },
  field: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    minHeight: 48,
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
  fieldError: {
    borderColor: theme.colors.danger,
  },
  value: {
    fontSize: theme.font.md,
    color: theme.colors.text,
  },
  placeholder: {
    color: theme.colors.textMuted,
  },
  error: {
    marginTop: theme.spacing.xs,
    color: theme.colors.danger,
    fontSize: theme.font.xs,
  },
});
