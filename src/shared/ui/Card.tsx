import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';

import {theme} from '@app/providers/theme';

interface CardProps {
  title: string;
  description?: string;
  selected?: boolean;
  onPress?: () => void;
}

export const Card: React.FC<CardProps> = ({
  title,
  description,
  selected,
  onPress,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        styles.base,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.title, selected && styles.titleSelected]}>
        {title}
      </Text>
      {description ? (
        <Text style={styles.description}>{description}</Text>
      ) : null}
      {selected ? <View style={styles.badge} /> : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.background,
    marginBottom: theme.spacing.md,
  },
  selected: {
    borderColor: theme.colors.primary,
    backgroundColor: '#EEF3FD',
  },
  pressed: {
    opacity: 0.9,
  },
  title: {
    fontSize: theme.font.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  titleSelected: {
    color: theme.colors.primary,
  },
  description: {
    fontSize: theme.font.sm,
    color: theme.colors.textMuted,
    lineHeight: 20,
  },
  badge: {
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.primary,
  },
});
