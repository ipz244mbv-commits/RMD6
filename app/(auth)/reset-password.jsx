import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import ScreenShell from '../../components/ScreenShell';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function ResetPasswordScreen() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email) {
      Alert.alert('Помилка', 'Вкажіть email для відновлення паролю.');
      return;
    }

    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      Alert.alert('Лист надіслано', 'Перевірте пошту для зміни паролю.');
    } catch (error) {
      Alert.alert('Помилка', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell>
      <View style={styles.card}>
        <Text style={styles.title}>Відновлення паролю</Text>
        <Text style={styles.subtitle}>Ми надішлемо лист Firebase з інструкцією для зміни паролю.</Text>
        <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <PrimaryButton title="Надіслати лист" loading={loading} onPress={onSubmit} />
        <Text style={styles.linkText}>
          <Link href="/login" style={styles.link}>Повернутися до входу</Link>
        </Text>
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
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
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
  linkText: {
    textAlign: 'center',
  },
  link: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
});
