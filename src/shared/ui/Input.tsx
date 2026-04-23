import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import {theme} from '@app/providers/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  readOnly?: boolean;
}

export const Input = React.forwardRef<TextInput, InputProps>(
  ({label, error, readOnly, style, ...rest}, ref) => {
    return (
      <View style={styles.wrapper}>
        {label ? <Text style={styles.label}>{label}</Text> : null}
        <TextInput
          ref={ref}
          editable={!readOnly}
          placeholderTextColor={theme.colors.textMuted}
          style={[
            styles.input,
            error ? styles.inputError : null,
            readOnly ? styles.inputReadOnly : null,
            style,
          ]}
          {...rest}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
  },
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: theme.spacing.md,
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
    fontSize: theme.font.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    minHeight: 48,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  inputReadOnly: {
    backgroundColor: theme.colors.card,
    color: theme.colors.textMuted,
  },
  error: {
    marginTop: theme.spacing.xs,
    color: theme.colors.danger,
    fontSize: theme.font.xs,
  },
});
