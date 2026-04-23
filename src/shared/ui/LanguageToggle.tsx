import React, {useCallback} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';

import {theme} from '@app/providers/theme';
import {useAppStore} from '@app/providers/store';
import type {Language} from '@entities/user/types';

const LANGS: Language[] = ['ru', 'en'];

export const LanguageToggle: React.FC = () => {
  const {i18n} = useTranslation();
  const setLanguage = useAppStore(s => s.setLanguage);

  const onPress = useCallback(
    (lang: Language) => {
      i18n.changeLanguage(lang);
      setLanguage(lang);
    },
    [i18n, setLanguage],
  );

  return (
    <View style={styles.wrapper}>
      {LANGS.map(lang => {
        const active = i18n.language === lang;
        return (
          <Pressable
            key={lang}
            onPress={() => onPress(lang)}
            style={[styles.item, active && styles.itemActive]}>
            <Text style={[styles.label, active && styles.labelActive]}>
              {lang.toUpperCase()}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.card,
    padding: 2,
  },
  item: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
  },
  itemActive: {
    backgroundColor: theme.colors.primary,
  },
  label: {
    fontSize: theme.font.xs,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
  labelActive: {
    color: '#FFFFFF',
  },
});
