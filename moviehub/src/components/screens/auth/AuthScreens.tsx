import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Film, Lock, Mail, User as UserIcon, ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { useTheme } from '../../../context/ThemeContext';
import { Button } from '../../common/Button';

// 1. WELCOME SCREEN
export const WelcomeScreen: React.FC = () => {
  const { navigate } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-between p-6 sm:p-12 overflow-hidden">
      {/* Background Film Still with Vignette */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/85 to-[#0B0E14]/40" />

      {/* Top Brand Tag */}
      <div className="relative z-10 flex items-center gap-2 pt-4">
        <div className="w-8 h-8 rounded-lg bg-[#E8B34D]/20 border border-[#E8B34D]/40 flex items-center justify-center">
          <Film size={16} className="text-[#E8B34D]" />
        </div>
        <span className="font-display font-bold text-lg tracking-wider text-[#F5F3EE]">MovieHub</span>
      </div>

      {/* Main Hero Card */}
      <div className="relative z-10 max-w-lg space-y-6 pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8B34D]/10 border border-[#E8B34D]/30 text-[#E8B34D] text-xs font-mono-code font-semibold">
          <span>CINEMA COLLECTIVE</span>
          <span>•</span>
          <span>SYNCED WATCH PARTIES</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#F5F3EE] leading-[1.15]">
          Curated Cinema.<br />
          <span className="text-[#E8B34D]">Late Night Screenings.</span>
        </h1>

        <p className="text-[#8B92A5] text-base sm:text-lg leading-relaxed max-w-md font-normal">
          Explore restored classics, modern cult gems, and synchronized watch rooms with real-time audio/video alignment.
        </p>

        <div className="pt-4 space-y-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => navigate({ name: 'auth_register' })}
            icon={<ArrowRight size={18} />}
            iconPosition="right"
          >
            Get Started
          </Button>

          <Button
            variant="glass"
            size="md"
            fullWidth
            onClick={() => navigate({ name: 'auth_login' })}
          >
            I already have an account
          </Button>
        </div>
      </div>
    </div>
  );
};

// 2. LOGIN SCREEN
export const LoginScreen: React.FC = () => {
  const { login, navigate } = useApp();
  const { tokens, resolvedTheme } = useTheme();
  const [email, setEmail] = useState('marcus.vance@cinema.io');
  const [password, setPassword] = useState('cinema1927!');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6">
      <div
        style={{
          backgroundColor: tokens.surfaceElevated,
          borderColor: tokens.border,
        }}
        className="w-full max-w-md rounded-[28px] border p-6 sm:p-8 relative shadow-2xl"
      >
        <button
          onClick={() => navigate({ name: 'auth_welcome' })}
          style={{ color: tokens.textSecondary }}
          className="flex items-center gap-1.5 text-xs font-medium mb-6 hover:text-[#E8B34D] transition-colors"
        >
          <ArrowLeft size={14} /> Back
        </button>

        <div className="mb-6">
          <h2 style={{ color: tokens.textPrimary }} className="font-display text-2xl sm:text-3xl font-bold">
            Welcome Back
          </h2>
          <p style={{ color: tokens.textSecondary }} className="text-sm mt-1">
            Sign in to access your watchlist & live rooms
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div
              style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
              className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border focus-within:border-[#E8B34D] transition-colors"
            >
              <Mail size={16} style={{ color: tokens.textSecondary }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                style={{ color: tokens.textPrimary }}
                className="w-full bg-transparent text-sm focus:outline-none placeholder:text-gray-500"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => navigate({ name: 'auth_forgot' })}
                style={{ color: tokens.accent }}
                className="text-xs font-medium hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div
              style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
              className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border focus-within:border-[#E8B34D] transition-colors"
            >
              <Lock size={16} style={{ color: tokens.textSecondary }} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ color: tokens.textPrimary }}
                className="w-full bg-transparent text-sm focus:outline-none placeholder:text-gray-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ color: tokens.textSecondary }}
                className="hover:opacity-100 p-0.5"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <Button variant="primary" size="lg" fullWidth type="submit">
              Log In
            </Button>
          </div>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div style={{ backgroundColor: tokens.border }} className="h-px flex-1" />
          <span style={{ color: tokens.textSecondary }} className="text-xs font-medium uppercase tracking-wider">
            or continue with
          </span>
          <div style={{ backgroundColor: tokens.border }} className="h-px flex-1" />
        </div>

        {/* Mock Social Logins */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => login('google.user@cinema.io', 'googlePass123')}
            style={{ backgroundColor: tokens.surface, borderColor: tokens.border, color: tokens.textPrimary }}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold hover:border-[#E8B34D] transition-colors"
          >
            <span>Google</span>
          </button>
          <button
            type="button"
            onClick={() => login('apple.user@cinema.io', 'applePass123')}
            style={{ backgroundColor: tokens.surface, borderColor: tokens.border, color: tokens.textPrimary }}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-semibold hover:border-[#E8B34D] transition-colors"
          >
            <span>Apple</span>
          </button>
        </div>

        <div className="mt-6 text-center text-xs" style={{ color: tokens.textSecondary }}>
          Don't have an account?{' '}
          <button
            onClick={() => navigate({ name: 'auth_register' })}
            style={{ color: tokens.accent }}
            className="font-semibold hover:underline"
          >
            Register
          </button>
        </div>
      </div>
    </div>
  );
};

// 3. REGISTER SCREEN
export const RegisterScreen: React.FC = () => {
  const { register, navigate } = useApp();
  const { tokens } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return strength;
  };

  const strength = getPasswordStrength();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreed) {
      setError('You must agree to the Terms of Service.');
      return;
    }
    setError('');
    register(name, email, password);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6">
      <div
        style={{
          backgroundColor: tokens.surfaceElevated,
          borderColor: tokens.border,
        }}
        className="w-full max-w-md rounded-[28px] border p-6 sm:p-8 relative shadow-2xl"
      >
        <button
          onClick={() => navigate({ name: 'auth_welcome' })}
          style={{ color: tokens.textSecondary }}
          className="flex items-center gap-1.5 text-xs font-medium mb-6 hover:text-[#E8B34D] transition-colors"
        >
          <ArrowLeft size={14} /> Back
        </button>

        <div className="mb-6">
          <h2 style={{ color: tokens.textPrimary }} className="font-display text-2xl sm:text-3xl font-bold">
            Create Account
          </h2>
          <p style={{ color: tokens.textSecondary }} className="text-sm mt-1">
            Join the late night cinema community
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Your Name
            </label>
            <div
              style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border focus-within:border-[#E8B34D]"
            >
              <UserIcon size={16} style={{ color: tokens.textSecondary }} />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Marcus Vance"
                style={{ color: tokens.textPrimary }}
                className="w-full bg-transparent text-sm focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div
              style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border focus-within:border-[#E8B34D]"
            >
              <Mail size={16} style={{ color: tokens.textSecondary }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="marcus@cinema.io"
                style={{ color: tokens.textPrimary }}
                className="w-full bg-transparent text-sm focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Password
            </label>
            <div
              style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border focus-within:border-[#E8B34D]"
            >
              <Lock size={16} style={{ color: tokens.textSecondary }} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                style={{ color: tokens.textPrimary }}
                className="w-full bg-transparent text-sm focus:outline-none"
                required
              />
            </div>

            {/* Password strength bar */}
            {password && (
              <div className="mt-2 space-y-1">
                <div className="flex justify-between items-center text-[10px] font-mono-code">
                  <span style={{ color: tokens.textSecondary }}>Security level</span>
                  <span style={{ color: strength >= 75 ? tokens.success : tokens.accent }}>
                    {strength >= 75 ? 'Strong' : strength >= 50 ? 'Medium' : 'Weak'}
                  </span>
                </div>
                <div style={{ backgroundColor: tokens.border }} className="h-1 w-full rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${strength}%`,
                      backgroundColor: strength >= 75 ? tokens.success : strength >= 50 ? tokens.accent : tokens.danger,
                    }}
                    className="h-full transition-all duration-300 rounded-full"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Confirm Password
            </label>
            <div
              style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border focus-within:border-[#E8B34D]"
            >
              <ShieldCheck size={16} style={{ color: tokens.textSecondary }} />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                style={{ color: tokens.textPrimary }}
                className="w-full bg-transparent text-sm focus:outline-none"
                required
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-4 h-4 rounded accent-[#E8B34D]"
            />
            <span style={{ color: tokens.textSecondary }} className="text-xs">
              I agree to the Terms of Service & Privacy Policy
            </span>
          </label>

          <div className="pt-3">
            <Button variant="primary" size="lg" fullWidth type="submit">
              Create Account
            </Button>
          </div>
        </form>

        <div className="mt-6 text-center text-xs" style={{ color: tokens.textSecondary }}>
          Already have an account?{' '}
          <button
            onClick={() => navigate({ name: 'auth_login' })}
            style={{ color: tokens.accent }}
            className="font-semibold hover:underline"
          >
            Log In
          </button>
        </div>
      </div>
    </div>
  );
};

// 4. FORGOT PASSWORD SCREEN
export const ForgotPasswordScreen: React.FC = () => {
  const { navigate } = useApp();
  const { tokens } = useTheme();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes('@')) {
      setSubmitted(true);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6">
      <div
        style={{
          backgroundColor: tokens.surfaceElevated,
          borderColor: tokens.border,
        }}
        className="w-full max-w-md rounded-[28px] border p-6 sm:p-8 relative shadow-2xl"
      >
        <button
          onClick={() => navigate({ name: 'auth_login' })}
          style={{ color: tokens.textSecondary }}
          className="flex items-center gap-1.5 text-xs font-medium mb-6 hover:text-[#E8B34D] transition-colors"
        >
          <ArrowLeft size={14} /> Back to login
        </button>

        {!submitted ? (
          <div>
            <div className="mb-6">
              <h2 style={{ color: tokens.textPrimary }} className="font-display text-2xl sm:text-3xl font-bold">
                Reset Password
              </h2>
              <p style={{ color: tokens.textSecondary }} className="text-sm mt-1">
                Enter your email address and we will send a password reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label style={{ color: tokens.textSecondary }} className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div
                  style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border focus-within:border-[#E8B34D]"
                >
                  <Mail size={16} style={{ color: tokens.textSecondary }} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    style={{ color: tokens.textPrimary }}
                    className="w-full bg-transparent text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button variant="primary" size="lg" fullWidth type="submit">
                  Send Reset Link
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <div className="text-center py-4 space-y-4">
            <div
              style={{ backgroundColor: 'rgba(95, 191, 138, 0.1)', color: tokens.success, borderColor: tokens.border }}
              className="w-14 h-14 rounded-full border mx-auto flex items-center justify-center"
            >
              <CheckCircle2 size={28} />
            </div>

            <h3 style={{ color: tokens.textPrimary }} className="font-display text-2xl font-bold">
              Check your email
            </h3>

            <p style={{ color: tokens.textSecondary }} className="text-sm leading-relaxed max-w-xs mx-auto">
              We have dispatched a password recovery instruction to <strong className="text-white">{email}</strong>.
            </p>

            <div className="pt-4">
              <Button variant="secondary" size="md" fullWidth onClick={() => navigate({ name: 'auth_login' })}>
                Return to Login
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// 5. VERIFY EMAIL SCREEN (With 6-digit Auto-Advancing Boxes & 30s Cooldown)
export const VerifyEmailScreen: React.FC<{ email: string }> = ({ email }) => {
  const { verifyEmailCode, showToast } = useApp();
  const { tokens } = useTheme();
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState(30);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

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

    // Auto-advance to next input
    if (val && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const fullCode = digits.join('');
    verifyEmailCode(fullCode);
  };

  const handleResend = () => {
    if (cooldown === 0) {
      setCooldown(30);
      showToast('A fresh verification code has been dispatched.', 'default');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6">
      <div
        style={{
          backgroundColor: tokens.surfaceElevated,
          borderColor: tokens.border,
        }}
        className="w-full max-w-md rounded-[28px] border p-6 sm:p-8 text-center shadow-2xl"
      >
        <div
          style={{ backgroundColor: 'rgba(232, 179, 77, 0.1)', color: tokens.accent, borderColor: tokens.border }}
          className="w-14 h-14 rounded-full border mx-auto flex items-center justify-center mb-4"
        >
          <Mail size={24} />
        </div>

        <h2 style={{ color: tokens.textPrimary }} className="font-display text-2xl font-bold mb-2">
          Verify Email
        </h2>

        <p style={{ color: tokens.textSecondary }} className="text-sm max-w-xs mx-auto mb-6">
          We sent a 6-digit confirmation code to <strong className="text-white">{email}</strong>
        </p>

        {/* 6-Digit Auto Advancing Input Boxes */}
        <div className="flex justify-center gap-2 sm:gap-3 mb-6">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => (inputsRef.current[idx] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              style={{
                backgroundColor: tokens.surface,
                borderColor: digit ? tokens.accent : tokens.border,
                color: tokens.textPrimary,
              }}
              className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-mono-code font-bold rounded-xl border focus:border-[#E8B34D] focus:outline-none transition-colors"
            />
          ))}
        </div>

        <div className="space-y-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={digits.join('').length < 6}
            onClick={handleVerify}
          >
            Verify
          </Button>

          <div className="text-xs pt-2" style={{ color: tokens.textSecondary }}>
            {cooldown > 0 ? (
              <span className="font-mono-code">Resend code in {cooldown}s</span>
            ) : (
              <button
                onClick={handleResend}
                style={{ color: tokens.accent }}
                className="font-semibold hover:underline"
              >
                Resend code
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
