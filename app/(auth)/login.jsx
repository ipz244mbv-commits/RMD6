import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import ScreenShell from '../../components/ScreenShell';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Помилка', 'Заповніть email та пароль.');
      return;
    }

    setLoading(true);
    try {
      await login({ email: email.trim(), password });
      router.replace('/');
    } catch (error) {
      Alert.alert('Не вдалося увійти', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell>
      <View style={styles.card}>
        <Text style={styles.title}>Вхід</Text>
        <Text style={styles.subtitle}>Авторизуйтеся, щоб редагувати свій профіль у Firestore.</Text>
        <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextField label="Пароль" value={password} onChangeText={setPassword} secureTextEntry />
        <PrimaryButton title="Увійти" loading={loading} onPress={onSubmit} />
        <Text style={styles.linkText}>
          Немає акаунта? <Link href="/register" style={styles.link}>Зареєструватися</Link>
        </Text>
        <Text style={styles.linkText}>
          <Link href="/reset-password" style={styles.link}>Відновити пароль</Link>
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
