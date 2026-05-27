import React from 'react';
import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import ScreenShell from '../components/ScreenShell';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../constants/theme';

export default function NotFoundScreen() {
  return (
    <ScreenShell>
      <View style={styles.card}>
        <Text style={styles.title}>Сторінку не знайдено</Text>
        <Text style={styles.subtitle}>Перевірте шлях або поверніться на головний екран.</Text>
        <Link href="/" asChild>
          <PrimaryButton title="На головну" />
        </Link>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    gap: 14,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
});
