import React, {useState} from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';

import {theme} from '@app/providers/theme';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string> {
  label?: string;
  value?: T;
  options: ReadonlyArray<SelectOption<T>>;
  onChange: (v: T) => void;
  error?: string;
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  error,
}: SelectProps<T>): React.JSX.Element {
  const {t} = useTranslation();
  const [open, setOpen] = useState(false);

  const selected = options.find(o => o.value === value);

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={() => setOpen(true)}
        style={[styles.field, error ? styles.fieldError : null]}>
        <Text style={[styles.value, !selected && styles.placeholder]}>
          {selected ? selected.label : t('placeholders.selectOption')}
        </Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={e => e.stopPropagation()}>
            <FlatList
              data={options}
              keyExtractor={o => o.value}
              renderItem={({item}) => (
                <Pressable
                  style={({pressed}) => [
                    styles.option,
                    pressed && styles.optionPressed,
                    item.value === value && styles.optionSelected,
                  ]}
                  onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}>
                  <Text style={styles.optionText}>{item.label}</Text>
                </Pressable>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {marginBottom: theme.spacing.md},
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
  fieldError: {borderColor: theme.colors.danger},
  value: {fontSize: theme.font.md, color: theme.colors.text},
  placeholder: {color: theme.colors.textMuted},
  error: {
    marginTop: theme.spacing.xs,
    color: theme.colors.danger,
    fontSize: theme.font.xs,
  },
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  sheet: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.lg,
    maxHeight: 400,
    overflow: 'hidden',
  },
  option: {
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  optionPressed: {backgroundColor: theme.colors.card},
  optionSelected: {backgroundColor: '#EEF3FD'},
  optionText: {fontSize: theme.font.md, color: theme.colors.text},
});
