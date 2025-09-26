import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  Platform,
  NativeModules,
  NativeEventEmitter,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  SafeAreaView,
} from 'react-native';
import PhonePePaymentSDK from 'react-native-phonepe-pg';
import axios from 'axios';

const { RNPhonePePayment } = NativeModules;
const eventEmitter = RNPhonePePayment
  ? new NativeEventEmitter(RNPhonePePayment)
  : null;

const App = () => {
  const [amount, setAmount] = useState('500');
  const [phone, setPhone] = useState('');
  const userId = 'MUID123'; // Replace with actual
  const merchantId = 'PGTESTPAYUAT'; // Updated to sandbox test ID
  const flowId = 'flow123'; // Unique per user/session
  const environment = 'SANDBOX';
  const enableLogging = true;
  const appSchema = Platform.OS === 'ios' ? 'myapp://' : null; // Matches Info.plist
  const callbackUrl = Platform.OS === 'ios' ? 'myapp://payment-callback' : null; // Custom callback URL
  const module_action = 'createPhonePeMerchantOrder';
  console.log('RNPhonePePayment:', RNPhonePePayment);

  const initiatePayment = async () => {
    console.log('initiatePayment called');
    if (!amount) {
      return Alert.alert('Error', 'Enter amount');
    }

    try {
      await PhonePePaymentSDK.init(
        environment,
        merchantId,
        flowId,
        enableLogging,
      );
      console.log('SDK Initialized');

      const response = await axios.post(
        'https://artonclick.in/admin-login/json/artonclick_webservices.php',
        {
          module_action,
          amount,
        },
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          timeout: 30000,
        },
      );
      const { token, orderId } = response.data.result;
      console.log('token', token);
      const result = await PhonePePaymentSDK.startTransaction('{}', token);

      console.log(
        'Transaction Result - Full:',
        JSON.stringify(result, null, 2),
      );
      Alert.alert('Transaction Result', JSON.stringify(result, null, 2));
    } catch (error) {
      console.error('Error', error);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.wrapper}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            <View style={styles.card}>
              <View style={styles.header}>
                <View style={styles.headerText}>
                  <Text style={styles.title}>PhonePe Payment</Text>
                  <Text style={styles.subtitle}>Secure • Fast • Trusted</Text>
                </View>
              </View>

              <View style={styles.preview}>
                <Text style={styles.previewLabel}>You will pay</Text>
                <Text style={styles.previewAmount}>
                  {amount ? `₹ ${Number(amount).toFixed(2)}` : '₹ 0.00'}
                </Text>
                <Text style={styles.previewPhone}>
                  {phone ? `To: +91 ${phone}` : 'Enter mobile number'}
                </Text>
              </View>

              <View style={styles.form}>
                <TextInput
                  placeholder="Amount (e.g. 199.00)"
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  style={styles.input}
                  returnKeyType="next"
                />
                <TextInput
                  placeholder="Phone (10 digits)"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  style={styles.input}
                  maxLength={10}
                />
              </View>

              <View style={styles.cta}>
                {/* Keeping original Button behaviour to avoid breaking flow */}
                <View style={styles.buttonWrapper}>
                  <Button
                    onPress={initiatePayment}
                    title="Pay with PhonePe"
                    color="#4c1d95"
                  />
                </View>
              </View>

              <Text style={styles.legal}>
                By tapping pay you agree to the terms & privacy policy.
              </Text>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Need help? </Text>
              <Text style={[styles.footerText, styles.footerLink]}>
                support@yourapp.com
              </Text>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f3f4f6' },
  wrapper: { flex: 1 },
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 6,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  logo: { width: 64, height: 48, marginRight: 12, borderRadius: 6 },
  headerText: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 12, color: '#6b7280', marginTop: 2 },

  preview: {
    backgroundColor: '#faf5ff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#f3e8ff',
  },
  previewLabel: { color: '#6b7280', fontSize: 12 },
  previewAmount: {
    fontSize: 26,
    fontWeight: '800',
    color: '#4c1d95',
    marginTop: 6,
  },
  previewPhone: { color: '#6b7280', fontSize: 12, marginTop: 4 },

  form: { marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#e6e7ef',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    backgroundColor: '#fff',
  },

  cta: { marginTop: 4 },
  buttonWrapper: {
    borderRadius: 10,
    overflow: 'hidden',
  },

  legal: { marginTop: 12, fontSize: 11, color: '#9ca3af', textAlign: 'center' },

  footer: {
    marginTop: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  footerText: { fontSize: 12, color: '#9ca3af' },
  footerLink: { marginLeft: 6, color: '#4c1d95' },
});

export default App;
