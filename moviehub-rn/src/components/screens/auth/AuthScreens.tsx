import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRootNavigation, useAppRoute } from '../../../navigation/hooks';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { Button } from '../../common/Button';

// 1. WELCOME SCREEN
export const WelcomeScreen: React.FC = () => {
  const navigation = useRootNavigation();
  const { tokens } = useTheme();

  return (
    <View style={styles.welcomeContainer}>
      <Image
        source={{ uri: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80' }}
        style={styles.welcomeBg}
      />
      <View style={styles.welcomeOverlay} />
      <View style={styles.welcomeContent}>
        <View style={[styles.brandBadge, { backgroundColor: `${tokens.accent}20`, borderColor: `${tokens.accent}40` }]}>
          <Ionicons name="film" size={16} color={tokens.accent} />
          <Text style={[styles.brandText, { color: tokens.textPrimary }]}>MovieHub</Text>
        </View>

        <View style={styles.heroBadge}>
          <Text style={[styles.heroBadgeText, { color: tokens.accent }]}>CINEMA COLLECTIVE</Text>
          <Text style={[styles.heroBadgeDot, { color: tokens.accent }]}>•</Text>
          <Text style={[styles.heroBadgeText, { color: tokens.accent }]}>SYNCED WATCH PARTIES</Text>
        </View>

        <Text style={[styles.heroTitle, { color: tokens.textPrimary }]}>
          Curated Cinema.{'\n'}
          <Text style={{ color: tokens.accent }}>Late Night Screenings.</Text>
        </Text>

        <Text style={[styles.heroSubtitle, { color: tokens.textSecondary }]}>
          Explore restored classics, modern cult gems, and synchronized watch rooms with real-time audio/video alignment.
        </Text>

        <View style={styles.heroActions}>
          <Button variant="primary" size="lg" fullWidth onPress={() => navigation.navigate('register')}>
            Get Started
          </Button>
          <Button variant="glass" size="md" fullWidth onPress={() => navigation.navigate('login')}>
            I already have an account
          </Button>
        </View>
      </View>
    </View>
  );
};

// 2. LOGIN SCREEN
export const LoginScreen: React.FC = () => {
  const { login } = useApp();
  const navigation = useRootNavigation();
  const { tokens } = useTheme();
  const [email, setEmail] = useState('marcus.vance@cinema.io');
  const [password, setPassword] = useState('cinema1927!');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    login(email, password);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.authContainer}>
      <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.authCard, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border }]}>
          <TouchableOpacity onPress={() => navigation.navigate('welcome')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={14} color={tokens.textSecondary} />
            <Text style={[styles.backText, { color: tokens.textSecondary }]}>Back</Text>
          </TouchableOpacity>

          <Text style={[styles.authTitle, { color: tokens.textPrimary }]}>Welcome Back</Text>
          <Text style={[styles.authSubtitle, { color: tokens.textSecondary }]}>Sign in to access your watchlist & live rooms</Text>

          {error ? (
            <View style={[styles.errorBox, { borderColor: 'rgba(232,96,76,0.3)' }]}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: tokens.textSecondary }]}>EMAIL ADDRESS</Text>
            <View style={[styles.inputWrapper, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <Ionicons name="mail-outline" size={16} color={tokens.textSecondary} />
              <TextInput
                style={[styles.input, { color: tokens.textPrimary }]}
                value={email}
                onChangeText={setEmail}
                placeholder="you@domain.com"
                placeholderTextColor="#666"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: tokens.textSecondary }]}>PASSWORD</Text>
              <TouchableOpacity onPress={() => navigation.navigate('forgot')}>
                <Text style={[styles.forgotText, { color: tokens.accent }]}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.inputWrapper, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <Ionicons name="lock-closed-outline" size={16} color={tokens.textSecondary} />
              <TextInput
                style={[styles.input, { color: tokens.textPrimary }]}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#666"
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={16} color={tokens.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <Button variant="primary" size="lg" fullWidth onPress={handleSubmit} style={{ marginTop: 8 }}>
            Log In
          </Button>

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: tokens.border }]} />
            <Text style={[styles.dividerText, { color: tokens.textSecondary }]}>or continue with</Text>
            <View style={[styles.dividerLine, { backgroundColor: tokens.border }]} />
          </View>

          <View style={styles.socialRow}>
            <TouchableOpacity
              style={[styles.socialBtn, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
              onPress={() => login('google.user@cinema.io', 'googlePass123')}
            >
              <Text style={[styles.socialText, { color: tokens.textPrimary }]}>Google</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.socialBtn, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
              onPress={() => login('apple.user@cinema.io', 'applePass123')}
            >
              <Text style={[styles.socialText, { color: tokens.textPrimary }]}>Apple</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.switchText, { color: tokens.textSecondary }]}>
            Don't have an account?{' '}
            <Text style={{ color: tokens.accent, fontWeight: '600' }} onPress={() => navigation.navigate('register')}>
              Register
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// 3. REGISTER SCREEN
export const RegisterScreen: React.FC = () => {
  const { register } = useApp();
  const navigation = useRootNavigation();
  const { tokens } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const getPasswordStrength = () => {
    if (!password) return 0;
    let s = 0;
    if (password.length >= 8) s += 25;
    if (/[A-Z]/.test(password)) s += 25;
    if (/[0-9]/.test(password)) s += 25;
    if (/[^A-Za-z0-9]/.test(password)) s += 25;
    return s;
  };
  const strength = getPasswordStrength();

  const handleRegister = () => {
    if (!name.trim()) { setError('Please enter your full name.'); return; }
    if (!email.includes('@')) { setError('Please enter a valid email address.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (!agreed) { setError('You must agree to the Terms of Service.'); return; }
    setError('');
    register(name, email, password);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.authContainer}>
      <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.authCard, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border }]}>
          <TouchableOpacity onPress={() => navigation.navigate('welcome')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={14} color={tokens.textSecondary} />
            <Text style={[styles.backText, { color: tokens.textSecondary }]}>Back</Text>
          </TouchableOpacity>

          <Text style={[styles.authTitle, { color: tokens.textPrimary }]}>Create Account</Text>
          <Text style={[styles.authSubtitle, { color: tokens.textSecondary }]}>Join the late night cinema community</Text>

          {error ? (
            <View style={[styles.errorBox, { borderColor: 'rgba(232,96,76,0.3)' }]}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: tokens.textSecondary }]}>YOUR NAME</Text>
            <View style={[styles.inputWrapper, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <Ionicons name="person-outline" size={16} color={tokens.textSecondary} />
              <TextInput style={[styles.input, { color: tokens.textPrimary }]} value={name} onChangeText={setName} placeholder="Marcus Vance" placeholderTextColor="#666" />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: tokens.textSecondary }]}>EMAIL ADDRESS</Text>
            <View style={[styles.inputWrapper, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <Ionicons name="mail-outline" size={16} color={tokens.textSecondary} />
              <TextInput style={[styles.input, { color: tokens.textPrimary }]} value={email} onChangeText={setEmail} placeholder="marcus@cinema.io" placeholderTextColor="#666" keyboardType="email-address" autoCapitalize="none" />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: tokens.textSecondary }]}>PASSWORD</Text>
            <View style={[styles.inputWrapper, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <Ionicons name="lock-closed-outline" size={16} color={tokens.textSecondary} />
              <TextInput style={[styles.input, { color: tokens.textPrimary }]} value={password} onChangeText={setPassword} placeholder="At least 8 characters" placeholderTextColor="#666" secureTextEntry />
            </View>
            {password ? (
              <View style={styles.strengthContainer}>
                <Text style={[styles.strengthLabel, { color: tokens.textSecondary }]}>Security level</Text>
                <Text style={[styles.strengthValue, { color: strength >= 75 ? tokens.success : tokens.accent }]}>
                  {strength >= 75 ? 'Strong' : strength >= 50 ? 'Medium' : 'Weak'}
                </Text>
                <View style={[styles.strengthTrack, { backgroundColor: tokens.border }]}>
                  <View style={[styles.strengthBar, { width: `${strength}%`, backgroundColor: strength >= 75 ? tokens.success : strength >= 50 ? tokens.accent : tokens.danger }]} />
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: tokens.textSecondary }]}>CONFIRM PASSWORD</Text>
            <View style={[styles.inputWrapper, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <Ionicons name="shield-checkmark-outline" size={16} color={tokens.textSecondary} />
              <TextInput style={[styles.input, { color: tokens.textPrimary }]} value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Confirm password" placeholderTextColor="#666" secureTextEntry />
            </View>
          </View>

          <TouchableOpacity onPress={() => setAgreed(!agreed)} style={styles.checkboxRow}>
            <View style={[styles.checkbox, { borderColor: tokens.border, backgroundColor: agreed ? tokens.accent : 'transparent' }]}>
              {agreed && <Ionicons name="checkmark" size={12} color="#0B0E14" />}
            </View>
            <Text style={[styles.checkboxText, { color: tokens.textSecondary }]}>I agree to the Terms of Service & Privacy Policy</Text>
          </TouchableOpacity>

          <Button variant="primary" size="lg" fullWidth onPress={handleRegister} style={{ marginTop: 8 }}>
            Create Account
          </Button>

          <Text style={[styles.switchText, { color: tokens.textSecondary, marginTop: 20 }]}>
            Already have an account?{' '}
            <Text style={{ color: tokens.accent, fontWeight: '600' }} onPress={() => navigation.navigate('login')}>
              Log In
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// 4. FORGOT PASSWORD SCREEN
export const ForgotPasswordScreen: React.FC = () => {
  const navigation = useRootNavigation();
  const { tokens } = useTheme();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.authContainer}>
      <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.authCard, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border }]}>
          <TouchableOpacity onPress={() => navigation.navigate('login')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={14} color={tokens.textSecondary} />
            <Text style={[styles.backText, { color: tokens.textSecondary }]}>Back to login</Text>
          </TouchableOpacity>

          {!submitted ? (
            <>
              <Text style={[styles.authTitle, { color: tokens.textPrimary }]}>Reset Password</Text>
              <Text style={[styles.authSubtitle, { color: tokens.textSecondary }]}>Enter your email address and we will send a password reset link.</Text>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: tokens.textSecondary }]}>EMAIL ADDRESS</Text>
                <View style={[styles.inputWrapper, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
                  <Ionicons name="mail-outline" size={16} color={tokens.textSecondary} />
                  <TextInput style={[styles.input, { color: tokens.textPrimary }]} value={email} onChangeText={setEmail} placeholder="you@domain.com" placeholderTextColor="#666" keyboardType="email-address" autoCapitalize="none" />
                </View>
              </View>

              <Button variant="primary" size="lg" fullWidth onPress={() => { if (email.includes('@')) setSubmitted(true); }} style={{ marginTop: 8 }}>
                Send Reset Link
              </Button>
            </>
          ) : (
            <View style={styles.successContainer}>
              <View style={[styles.successIcon, { backgroundColor: 'rgba(95,191,138,0.1)', borderColor: tokens.border }]}>
                <Ionicons name="checkmark-circle" size={28} color={tokens.success} />
              </View>
              <Text style={[styles.authTitle, { color: tokens.textPrimary, textAlign: 'center' }]}>Check your email</Text>
              <Text style={[styles.authSubtitle, { color: tokens.textSecondary, textAlign: 'center' }]}>
                We have dispatched a password recovery instruction to {email}.
              </Text>
              <Button variant="secondary" size="md" fullWidth onPress={() => navigation.navigate('login')} style={{ marginTop: 16 }}>
                Return to Login
              </Button>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// 5. VERIFY EMAIL SCREEN
export const VerifyEmailScreen: React.FC = () => {
  const route = useAppRoute<'verify'>();
  const email = route.params?.email || '';
  const { verifyEmailCode, showToast } = useApp();
  const { tokens } = useTheme();
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState(30);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  const handleDigitChange = (index: number, val: string) => {
    if (!/^\d*$/.test(val)) return;
    const newDigits = [...digits];
    newDigits[index] = val.slice(-1);
    setDigits(newDigits);
    if (val && index < 5) inputRefs.current[index + 1]?.focus();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.authContainer}>
      <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.authCard, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border, alignItems: 'center' }]}>
          <View style={[styles.verifyIcon, { backgroundColor: `${tokens.accent}15`, borderColor: tokens.border }]}>
            <Ionicons name="mail" size={24} color={tokens.accent} />
          </View>
          <Text style={[styles.authTitle, { color: tokens.textPrimary, textAlign: 'center' }]}>Verify Email</Text>
          <Text style={[styles.authSubtitle, { color: tokens.textSecondary, textAlign: 'center' }]}>
            We sent a 6-digit confirmation code to {email}
          </Text>

          <View style={styles.digitRow}>
            {digits.map((digit, idx) => (
              <TextInput
                key={idx}
                ref={(el) => { inputRefs.current[idx] = el; }}
                style={[styles.digitInput, { backgroundColor: tokens.surface, borderColor: digit ? tokens.accent : tokens.border, color: tokens.textPrimary }]}
                value={digit}
                onChangeText={(val) => handleDigitChange(idx, val)}
                keyboardType="number-pad"
                maxLength={1}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === 'Backspace' && !digit && idx > 0) {
                    inputRefs.current[idx - 1]?.focus();
                  }
                }}
              />
            ))}
          </View>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => verifyEmailCode(digits.join(''))}
            disabled={digits.join('').length < 6}
            style={{ marginTop: 12 }}
          >
            Verify
          </Button>

          <Text style={[styles.cooldownText, { color: tokens.textSecondary, marginTop: 12 }]}>
            {cooldown > 0 ? (
              `Resend code in ${cooldown}s`
            ) : (
              <Text style={{ color: tokens.accent, fontWeight: '600' }} onPress={() => { setCooldown(30); showToast('A fresh verification code has been dispatched.', 'default'); }}>
                Resend code
              </Text>
            )}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  welcomeContainer: { flex: 1 },
  welcomeBg: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  welcomeOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(11,14,20,0.7)' },
  welcomeContent: { flex: 1, justifyContent: 'flex-end', padding: 24, paddingBottom: 48 },
  brandBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, alignSelf: 'flex-start', marginBottom: 24 },
  brandText: { fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(232,179,77,0.1)', borderWidth: 1, borderColor: 'rgba(232,179,77,0.3)', alignSelf: 'flex-start', marginBottom: 16 },
  heroBadgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  heroBadgeDot: { fontSize: 10 },
  heroTitle: { fontSize: 32, fontWeight: '800', lineHeight: 40, marginBottom: 12 },
  heroSubtitle: { fontSize: 15, lineHeight: 22, marginBottom: 24 },
  heroActions: { gap: 12 },
  authContainer: { flex: 1 },
  authScroll: { flexGrow: 1, justifyContent: 'center', padding: 16 },
  authCard: { borderRadius: 28, borderWidth: 1, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 24, elevation: 12 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 24 },
  backText: { fontSize: 12, fontWeight: '500' },
  authTitle: { fontSize: 26, fontWeight: '700', marginBottom: 4 },
  authSubtitle: { fontSize: 14, marginBottom: 20 },
  errorBox: { padding: 12, borderRadius: 12, backgroundColor: 'rgba(232,96,76,0.1)', borderWidth: 1, marginBottom: 16 },
  errorText: { color: '#E8604C', fontSize: 12 },
  inputGroup: { marginBottom: 14 },
  label: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  forgotText: { fontSize: 12, fontWeight: '500' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  input: { flex: 1, fontSize: 14, padding: 0 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 11, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
  socialRow: { flexDirection: 'row', gap: 12 },
  socialBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  socialText: { fontSize: 12, fontWeight: '600' },
  switchText: { fontSize: 12, textAlign: 'center', marginTop: 20 },
  strengthContainer: { marginTop: 8 },
  strengthLabel: { fontSize: 10, fontWeight: '600' },
  strengthValue: { fontSize: 10, fontWeight: '600', position: 'absolute', right: 0 },
  strengthTrack: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  strengthBar: { height: '100%', borderRadius: 2 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  checkbox: { width: 16, height: 16, borderRadius: 4, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  checkboxText: { fontSize: 12, flex: 1 },
  successContainer: { alignItems: 'center', paddingVertical: 16 },
  successIcon: { width: 56, height: 56, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginBottom: 16 },
  verifyIcon: { width: 56, height: 56, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginBottom: 16 },
  digitRow: { flexDirection: 'row', gap: 8, marginVertical: 20 },
  digitInput: { width: 44, height: 52, borderRadius: 12, borderWidth: 1, textAlign: 'center', fontSize: 20, fontWeight: '700' },
  cooldownText: { fontSize: 12 },
});
