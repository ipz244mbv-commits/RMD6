import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import ScreenShell from '../../components/ScreenShell';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen() {
  const { currentUser, profile, saveProfile, logout, changePassword, deleteAccount } = useAuth();
  const [name, setName] = useState(profile?.name ?? '');
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '');
  const [city, setCity] = useState(profile?.city ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const email = useMemo(() => currentUser?.email ?? profile?.email ?? '', [currentUser, profile]);

  useEffect(() => {
    setName(profile?.name ?? '');
    setAge(profile?.age ? String(profile.age) : '');
    setCity(profile?.city ?? '');
  }, [profile]);

  const onSave = async () => {
    if (!name || !age || !city) {
      Alert.alert('Помилка', 'Заповніть ім’я, вік і місто.');
      return;
    }

    if (Number.isNaN(Number(age))) {
      Alert.alert('Помилка', 'Вік має бути числом.');
      return;
    }

    setSaving(true);
    try {
      await saveProfile({ name, age, city });
      Alert.alert('Збережено', 'Профіль оновлено у Firestore.');
    } catch (error) {
      Alert.alert('Помилка', error.message);
    } finally {
      setSaving(false);
    }
  };

  const onChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert('Помилка', 'Вкажіть поточний і новий пароль.');
      return;
    }

    setChangingPassword(true);
    try {
      await changePassword({ currentPassword, nextPassword: newPassword });
      setCurrentPassword('');
      setNewPassword('');
      Alert.alert('Готово', 'Пароль змінено.');
    } catch (error) {
      Alert.alert('Помилка', error.message);
    } finally {
      setChangingPassword(false);
    }
  };

  const onDeleteAccount = () => {
    Alert.alert('Підтвердження', 'Видалити акаунт разом з профілем?', [
      { text: 'Скасувати', style: 'cancel' },
      {
        text: 'Видалити',
        style: 'destructive',
        onPress: async () => {
          if (!currentPassword) {
            Alert.alert('Помилка', 'Для видалення введіть поточний пароль.');
            return;
          }

          setDeleting(true);
          try {
            await deleteAccount(currentPassword);
          } catch (error) {
            Alert.alert('Помилка', error.message);
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  };

  return (
    <ScreenShell>
      <View style={styles.hero}>
        <Text style={styles.title}>Профіль користувача</Text>
        <Text style={styles.subtitle}>UID: {currentUser?.uid}</Text>
        <Text style={styles.subtitle}>Email: {email}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Персональні дані</Text>
        <TextField label="Ім'я" value={name} onChangeText={setName} />
        <TextField label="Вік" value={age} onChangeText={setAge} keyboardType="number-pad" />
        <TextField label="Місто" value={city} onChangeText={setCity} />
        <PrimaryButton title="Зберегти профіль" loading={saving} onPress={onSave} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Зміна паролю</Text>
        <TextField label="Поточний пароль" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry />
        <TextField label="Новий пароль" value={newPassword} onChangeText={setNewPassword} secureTextEntry />
        <PrimaryButton title="Змінити пароль" loading={changingPassword} onPress={onChangePassword} />
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Вийти" onPress={logout} />
        <PrimaryButton title="Видалити акаунт" variant="danger" loading={deleting} onPress={onDeleteAccount} />
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.text,
    borderRadius: 24,
    padding: 20,
    gap: 8,
  },
  title: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  actions: {
    gap: 12,
    paddingBottom: 12,
  },
});
