import React, {useEffect, useRef} from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {theme} from '@app/providers/theme';

interface OtpInputProps {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  autoFocus?: boolean;
  hasError?: boolean;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  value,
  onChange,
  length = 6,
  autoFocus = true,
  hasError,
}) => {
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (autoFocus) {
      const t = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(t);
    }
  }, [autoFocus]);

  const focus = () => inputRef.current?.focus();

  const handleChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, length);
    onChange(digits);
  };

  return (
    <Pressable onPress={focus} style={styles.wrapper}>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        maxLength={length}
        style={styles.hidden}
        caretHidden
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
      />
      <View style={styles.cells}>
        {Array.from({length}).map((_, i) => {
          const char = value[i] ?? '';
          const active = i === value.length;
          return (
            <View
              key={i}
              style={[
                styles.cell,
                active && styles.cellActive,
                hasError && styles.cellError,
              ]}>
              <Text style={styles.cellText}>{char}</Text>
            </View>
          );
        })}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  hidden: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: '100%',
  },
  cells: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 52,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.background,
  },
  cellError: {
    borderColor: theme.colors.danger,
  },
  cellText: {
    fontSize: theme.font.xl,
    fontWeight: '600',
    color: theme.colors.text,
  },
});
