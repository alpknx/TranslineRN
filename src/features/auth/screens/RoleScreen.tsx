import React, {useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';

import type {ScreenProps} from '@app/navigation/types';
import {useAppStore} from '@app/providers/store';
import {Button} from '@shared/ui/Button';
import {Card} from '@shared/ui/Card';
import {ScreenContainer} from '@shared/ui/ScreenContainer';
import {theme} from '@app/providers/theme';
import type {Role} from '@entities/user/types';

export const RoleScreen: React.FC<ScreenProps<'Role'>> = ({navigation}) => {
  const {t} = useTranslation();
  const storedRole = useAppStore(s => s.role);
  const setRole = useAppStore(s => s.setRole);

  const [selected, setSelected] = useState<Role | null>(storedRole);

  const handleNext = () => {
    if (!selected) {
      return;
    }
    setRole(selected);
    navigation.navigate('Sms');
  };

  return (
    <ScreenContainer
      footer={
        <Button
          title={t('common.next')}
          onPress={handleNext}
          disabled={!selected}
        />
      }>
      <View style={styles.hero}>
        <Text style={styles.heading}>{t('role.title')}</Text>
        <Text style={styles.subheading}>{t('role.subtitle')}</Text>
      </View>
      <Card
        title={t('role.customer.title')}
        description={t('role.customer.description')}
        selected={selected === 'customer'}
        onPress={() => setSelected('customer')}
      />
      <Card
        title={t('role.carrier.title')}
        description={t('role.carrier.description')}
        selected={selected === 'carrier'}
        onPress={() => setSelected('carrier')}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  hero: {marginBottom: theme.spacing.xl},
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
});
