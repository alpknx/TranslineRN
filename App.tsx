import React, {useEffect, useState} from 'react';
import {ActivityIndicator, StatusBar, StyleSheet, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {initI18n} from '@shared/i18n';
import {useAppStore} from '@app/providers/store';
import {RootNavigator} from '@app/navigation/RootNavigator';
import {theme} from '@app/providers/theme';

export default function App(): React.JSX.Element {
  const hydrated = useAppStore(s => s.hydrated);
  const storedLanguage = useAppStore(s => s.language);
  const [i18nReady, setI18nReady] = useState(false);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    initI18n(storedLanguage).then(() => setI18nReady(true));
  }, [hydrated, storedLanguage]);

  if (!hydrated || !i18nReady) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.colors.background}
      />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
});
