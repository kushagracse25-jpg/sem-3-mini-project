import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, KeyRound, ShieldCheck, Mail, Lock, Sparkles, ArrowRight } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassIconTile } from '../components/glass/GlassIconTile';

export function LoginPage() {
  const { loginWithToken } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('vendor'); // 'vendor' | 'officer'
  const [phone, setPhone] = useState('9876543210');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtp, setDemoOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [isExisting, setIsExisting] = useState(true);

  const [email, setEmail] = useState('admin@vendorportal.gov.in');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/request-otp', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      });
      setOtpSent(true);
      setDemoOtp(res.demoOtp || '123456');
      setOtp(res.demoOtp || '123456');
      setIsExisting(res.isExistingUser);
      showToast(`Demo OTP generated: ${res.demoOtp}`, 'success');
    } catch (err) {
      setErrorMsg(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ phone, otp, full_name: fullName }),
      });
      loginWithToken(res.token, res.user, res.vendor);
      showToast(`Welcome, ${res.user.full_name}!`, 'success');
      if (res.vendor) {
        navigate('/vendor/dashboard');
      } else {
        navigate('/register');
      }
    } catch (err) {
      setErrorMsg(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOfficerLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/admin-login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      loginWithToken(res.token, res.user, null);
      showToast(`Signed in as ${res.user.full_name}`, 'success');
      navigate('/admin/dashboard');
    } catch (err) {
      setErrorMsg(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-8 sm:py-14">
      <GlassCard lens className="p-6 sm:p-8 liquid-lens-edge">
        <div className="flex items-center gap-3 mb-6">
          <GlassIconTile icon={ShieldCheck} active size="md" />
          <div>
            <h1 className="font-display font-bold text-2xl text-white">{t('login.title')}</h1>
            <p className="text-xs sm:text-sm text-white/65">{t('login.subtitle')}</p>
          </div>
        </div>

        {/* Mode Toggle Pill */}
        <div className="liquid-glass rounded-full p-1 flex mb-6">
          {[
            { id: 'vendor', label: t('login.tabVendor') },
            { id: 'officer', label: t('login.tabOfficer') },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setErrorMsg('');
              }}
              className={`relative flex-1 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                mode === tab.id ? 'text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              {mode === tab.id && (
                <motion.span
                  layoutId="login-tab-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FF6A1A] to-[#E84A00] shadow-[0_4px_20px_rgba(255,106,26,0.45)]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {mode === 'vendor' ? (
            <motion.div
              key="vendor-form"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {!otpSent ? (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <GlassInput
                    id="vendor-phone"
                    label={t('login.phoneLabel')}
                    icon={Phone}
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    valid={/^[6-9]\d{9}$/.test(phone)}
                    error={errorMsg}
                    required
                  />

                  <GlassButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    pulse
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? 'Sending OTP...' : t('login.sendOtp')}
                    <ArrowRight className="w-4 h-4" />
                  </GlassButton>

                  <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 text-xs text-white/70 space-y-1.5">
                    <p className="font-semibold text-[#FF8A3D] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Quick Demo Accounts
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setPhone('9876543210')}
                        className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#FF6A1A]/30 transition-colors"
                      >
                        Approved Vendor: 9876543210
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhone('9876543215')}
                        className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#FF6A1A]/30 transition-colors"
                      >
                        Under Review: 9876543215
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhone('9998887776')}
                        className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#FF6A1A]/30 transition-colors"
                      >
                        New Registration: 9998887776
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="rounded-2xl bg-[#FF6A1A]/15 border border-[#FF8A3D]/45 p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-white/75">{t('login.demoOtpBanner')}</p>
                      <p className="font-mono font-bold text-xl text-[#FF8A3D] tracking-widest mt-0.5">
                        {demoOtp}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="text-xs text-white/70 hover:text-white underline"
                    >
                      Change Number
                    </button>
                  </div>

                  {!isExisting && (
                    <GlassInput
                      id="vendor-name"
                      label="Your Full Name (New Account)"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      valid={fullName.trim().length >= 3}
                      required
                    />
                  )}

                  <GlassInput
                    id="vendor-otp"
                    label={t('login.otpLabel')}
                    icon={KeyRound}
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    valid={/^\d{6}$/.test(otp)}
                    error={errorMsg}
                    required
                  />

                  <GlassButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    pulse
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? 'Verifying...' : t('login.verifyOtp')}
                  </GlassButton>
                </form>
              )}
            </motion.div>
          ) : (
            <motion.form
              key="officer-form"
              onSubmit={handleOfficerLogin}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <GlassInput
                id="officer-email"
                label={t('login.emailLabel')}
                icon={Mail}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                valid={email.includes('@')}
                required
              />
              <GlassInput
                id="officer-password"
                label={t('login.passwordLabel')}
                icon={Lock}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errorMsg}
                required
              />

              <GlassButton
                type="submit"
                variant="primary"
                size="lg"
                pulse
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Signing In...' : t('login.signInOfficer')}
              </GlassButton>

              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 text-xs text-white/70 space-y-1.5">
                <p className="font-semibold text-[#FF8A3D]">Demo Officer Credentials:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('admin@vendorportal.gov.in');
                      setPassword('Admin@123');
                    }}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#FF6A1A]/30 transition-colors"
                  >
                    Admin: admin@vendorportal.gov.in / Admin@123
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('officer@vendorportal.gov.in');
                      setPassword('Officer@123');
                    }}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#FF6A1A]/30 transition-colors"
                  >
                    Inspector: officer@vendorportal.gov.in / Officer@123
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </GlassCard>
    </div>
  );
}
