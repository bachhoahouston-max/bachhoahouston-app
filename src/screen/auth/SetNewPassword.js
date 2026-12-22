import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import React, { useContext, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import Toast from 'react-native-toast-message';
import { LoadContext, UserContext } from '../../../App';
import { Post } from '../../Assets/Helpers/Service';
import { reset } from '../../../navigationRef';

const MIN_LENGTH = 8;

// Shown after signing in with a temporary password set by the store
const SetNewPassword = () => {
  const { t } = useTranslation();
  const [, setLoading] = useContext(LoadContext);
  const [user, setuser] = useContext(UserContext);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [show, setShow] = useState(false);

  const showError = text => Toast.show({ type: 'error', text1: text });

  const submit = () => {
    if (password.length < MIN_LENGTH) {
      showError(t('Password must be at least 8 characters'));
      return;
    }
    if (password !== confirmPassword) {
      showError(t('Passwords do not match'));
      return;
    }

    setLoading(true);
    Post('setNewPassword', { password }, {}).then(
      async res => {
        setLoading(false);
        if (!res?.status) {
          showError(res?.data?.message || res?.message);
          return;
        }
        const stored = JSON.parse(await AsyncStorage.getItem('userDetail'));
        const updated = { ...stored, mustChangePassword: false };
        await AsyncStorage.setItem('userDetail', JSON.stringify(updated));
        // The saved sign-in still holds the temporary password
        await AsyncStorage.removeItem('authDetails');
        setuser(updated);
        Toast.show({ type: 'success', text1: t('Your password has been changed') });
        reset(updated.isAffiliate === true ? 'Affiliation' : 'App');
      },
      err => {
        setLoading(false);
        console.log(err);
      },
    );
  };

  const signOut = async () => {
    await AsyncStorage.removeItem('userDetail');
    setuser({});
    reset('Auth');
  };

  const field = (label, value, onChange) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        secureTextEntry={!show}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('Set a new password')}</Text>
        <Text style={styles.subtitle}>
          {t('You signed in with a temporary password. Create your own to continue.')}
        </Text>
        {!!user?.email && <Text style={styles.email}>{user.email}</Text>}

        {field(t('New password'), password, setPassword)}
        {field(t('Confirm password'), confirmPassword, setConfirmPassword)}

        <TouchableOpacity onPress={() => setShow(!show)}>
          <Text style={styles.link}>{show ? '☑' : '☐'} {t('Show password')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={submit}>
          <Text style={styles.buttonText}>{t('Save password')}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={signOut}>
          <Text style={styles.signOut}>{t('Sign out')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SetNewPassword;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8F5E9' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2E7D32', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#555555', marginBottom: 8 },
  email: { fontSize: 15, color: '#000000', marginBottom: 16 },
  field: { marginBottom: 16 },
  label: { fontSize: 14, color: '#333333', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C8E6C9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#000000',
  },
  link: { fontSize: 14, color: '#333333', marginBottom: 24 },
  button: {
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  signOut: { textAlign: 'center', color: '#555555', marginTop: 16 },
});
