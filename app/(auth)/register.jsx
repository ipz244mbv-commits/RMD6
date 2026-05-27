import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import ScreenShell from '../../components/ScreenShell';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!name || !email || !password) {
      Alert.alert('Помилка', 'Заповніть всі поля.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Помилка', 'Пароль має містити щонайменше 6 символів.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Помилка', 'Паролі не збігаються.');
      return;
    }

    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      router.replace('/');
    } catch (error) {
      Alert.alert('Не вдалося зареєструватися', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell>
      <View style={styles.card}>
        <Text style={styles.title}>Реєстрація</Text>
        <Text style={styles.subtitle}>Створіть обліковий запис, щоб зберігати персональні дані у Firestore.</Text>
        <TextField label="Ім'я" value={name} onChangeText={setName} />
        <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextField label="Пароль" value={password} onChangeText={setPassword} secureTextEntry />
        <TextField label="Підтвердження пароля" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
        <PrimaryButton title="Зареєструватися" loading={loading} onPress={onSubmit} />
        <Text style={styles.linkText}>
          Вже маєте акаунт? <Link href="/login" style={styles.link}>Увійти</Link>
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
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  linkText: {
    color: colors.muted,
    textAlign: 'center',
  },
  link: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
});
