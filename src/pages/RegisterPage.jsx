import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  User,
  Upload,
  CreditCard,
  Store,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Smartphone,
} from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassIconTile } from '../components/glass/GlassIconTile';

const AREAS = [
  'Malleshwaram',
  'Jayanagar',
  'KR Market',
  'Indiranagar',
  'Koramangala',
  'Shivajinagar',
  'Basavanagudi',
  'Rajajinagar',
];

const CATEGORIES = [
  'Fruits & Vegetables',
  'Street Food & Tea',
  'Flowers & Pooja',
  'Textiles & Apparel',
  'Footwear & Repairs',
  'Electronics & Accessories',
  'Handicrafts & Toys',
];

export function RegisterPage() {
  const { user, vendor, refreshMe } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    full_name: vendor?.full_name || user?.full_name || '',
    age: vendor?.age || '32',
    gender: vendor?.gender || 'Male',
    id_proof_type: vendor?.id_proof_type || 'Aadhaar Card',
    aadhaar_last4: vendor?.aadhaar_last4 || '',
    vending_type: vendor?.vending_type || 'stationary',
    goods_category: vendor?.goods_category || 'Fruits & Vegetables',
    goods_description: vendor?.goods_description || '',
    area: vendor?.area || 'Malleshwaram',
    vending_location: vendor?.vending_location || '',
    years_of_vending: vendor?.years_of_vending || '3',
    upi_id: vendor?.upi_id || '',
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(vendor?.photo_url ? resolveAssetUrl(vendor.photo_url) : '');
  const [idFile, setIdFile] = useState(null);
  const [idPreview, setIdPreview] = useState(vendor?.id_proof_url ? resolveAssetUrl(vendor.id_proof_url) : '');

  useEffect(() => {
    if (vendor?.status === 'approved') {
      navigate('/vendor/dashboard');
    }
  }, [vendor, navigate]);

  const handleFileChange = (e, kind) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must be under 5 MB.', 'error');
      return;
    }
    const url = URL.createObjectURL(file);
    if (kind === 'photo') {
      setPhotoFile(file);
      setPhotoPreview(url);
    } else {
      setIdFile(file);
      setIdPreview(url);
    }
  };

  const validateStep = (s) => {
    const nextErrors = {};
    if (s === 1) {
      if (!form.full_name.trim() || form.full_name.trim().length < 2) {
        nextErrors.full_name = 'Enter your full legal name.';
      }
      if (!form.age || Number(form.age) < 18 || Number(form.age) > 85) {
        nextErrors.age = 'Age must be between 18 and 85.';
      }
    } else if (s === 2) {
      if (!/^\d{4}$/.test(form.aadhaar_last4)) {
        nextErrors.aadhaar_last4 = 'Enter the last 4 digits of your ID number.';
      }
    } else if (s === 3) {
      if (!form.vending_location.trim()) {
        nextErrors.vending_location = 'Specify your street/landmark vending spot.';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const nextStep = () => {
    if (!validateStep(step)) {
      showToast('Please fix the highlighted fields.', 'error');
      return;
    }
    setDirection(1);
    setStep((s) => Math.min(4, s + 1));
  };

  const prevStep = () => {
    setDirection(-1);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (photoFile) fd.append('photo', photoFile);
      if (idFile) fd.append('id_proof', idFile);

      await apiRequest('/vendors/register', {
        method: 'POST',
        body: fd,
      });
      await refreshMe();
      showToast('Application submitted! Tracking live on your dashboard.', 'success');
      navigate('/vendor/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const stepMeta = [
    { num: 1, title: t('register.step1'), icon: User },
    { num: 2, title: t('register.step2'), icon: CreditCard },
    { num: 3, title: t('register.step3'), icon: Store },
    { num: 4, title: t('register.step4'), icon: CheckCircle2 },
  ];

  const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? 48 : -48, opacity: 0, filter: 'blur(8px)' }),
    center: { x: 0, opacity: 1, filter: 'blur(0px)' },
    exit: (dir) => ({ x: dir > 0 ? -48 : 48, opacity: 0, filter: 'blur(8px)' }),
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-14 pt-2">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-3xl text-white">{t('register.title')}</h1>
        <p className="text-sm text-white/65">{t('register.subtitle')}</p>
      </div>

      {/* Animated Multi-Step Progress Bar */}
      <GlassCard tilt={false} className="p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-4 gap-2">
          {stepMeta.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <div key={s.num} className="flex flex-col items-center text-center gap-1.5">
                <GlassIconTile icon={s.icon} size="sm" active={active || done} />
                <span
                  className={`text-[11px] font-semibold hidden sm:block ${
                    active ? 'text-[#FF8A3D]' : done ? 'text-[#3DDC97]' : 'text-white/50'
                  }`}
                >
                  {s.title}
                </span>
              </div>
            );
          })}
        </div>

        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#FF6A1A] to-[#FF8A3D]"
            initial={false}
            animate={{ width: `${(step / 4) * 100}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
          />
        </div>
      </GlassCard>

      {/* Step Content (overflow-visible so dark glass dropdowns are never clipped) */}
      <GlassCard tilt={false} className="p-7 sm:p-8 overflow-visible relative z-20">
        <AnimatePresence mode="wait" custom={direction}>
          {step === 1 && (
            <motion.div
              key="step1"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              <h2 className="font-display font-bold text-xl text-white">1. {t('register.step1')}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <GlassInput
                  id="reg-name"
                  label="Full Name (as per Aadhaar)"
                  icon={User}
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  error={errors.full_name}
                  valid={form.full_name.trim().length >= 3}
                  required
                />
                <GlassInput
                  id="reg-age"
                  label="Age"
                  type="number"
                  min={18}
                  max={85}
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  error={errors.age}
                  valid={Number(form.age) >= 18 && Number(form.age) <= 85}
                  required
                />
              </div>

              <GlassInput
                id="reg-gender"
                label="Gender"
                as="select"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </GlassInput>

              {/* Photo Upload */}
              <div className="liquid-glass rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/15 overflow-hidden flex items-center justify-center shrink-0">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Vendor preview" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-white/35" />
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <p className="text-sm font-semibold text-white">Vendor Photograph</p>
                  <p className="text-xs text-white/60">JPG, PNG or WebP up to 5 MB (printed on Digital ID)</p>
                </div>
                <label className="cursor-pointer">
                  <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'photo')} className="hidden" />
                  <span className="liquid-glass rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 hover:border-[#FF8A3D]/60">
                    <GlassIconTile icon={Upload} size="sm" motionType="upload" active />
                    Upload Photo
                  </span>
                </label>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              <h2 className="font-display font-bold text-xl text-white">2. {t('register.step2')}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <GlassInput
                  id="reg-id-type"
                  label="ID Document Type"
                  as="select"
                  value={form.id_proof_type}
                  onChange={(e) => setForm({ ...form, id_proof_type: e.target.value })}
                >
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="Voter ID">Voter ID (EPIC)</option>
                  <option value="Ration Card">Ration Card</option>
                  <option value="Driving License">Driving License</option>
                </GlassInput>

                <GlassInput
                  id="reg-last4"
                  label="Last 4 Digits of ID"
                  icon={CreditCard}
                  maxLength={4}
                  value={form.aadhaar_last4}
                  onChange={(e) => setForm({ ...form, aadhaar_last4: e.target.value.replace(/\D/g, '') })}
                  error={errors.aadhaar_last4}
                  valid={/^\d{4}$/.test(form.aadhaar_last4)}
                  required
                />
              </div>

              {/* ID Proof File Upload */}
              <div className="liquid-glass rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">Upload Identity Document</p>
                    <p className="text-xs text-white/60">Clear photo or PDF scan (max 5 MB)</p>
                  </div>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => handleFileChange(e, 'id')}
                      className="hidden"
                    />
                    <span className="liquid-glass rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 hover:border-[#FF8A3D]/60">
                      <GlassIconTile icon={Upload} size="sm" motionType="upload" active />
                      {idFile ? 'Replace File' : 'Choose ID File'}
                    </span>
                  </label>
                </div>

                {idPreview && (
                  <div className="rounded-xl overflow-hidden border border-white/15 max-h-48 bg-black/40 flex items-center justify-center">
                    <img src={idPreview} alt="ID proof preview" className="max-h-48 object-contain" />
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              <h2 className="font-display font-bold text-xl text-white">3. {t('register.step3')}</h2>

              {/* Stationary vs Mobile selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { id: 'stationary', title: 'Stationary Stall', desc: 'Fixed kiosk, table, or pavement spot' },
                  { id: 'mobile', title: 'Mobile Cart / Cycle', desc: 'Pushcart or moving street vendor' },
                ].map((opt) => {
                  const selected = form.vending_type === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForm({ ...form, vending_type: opt.id })}
                      className={`text-left p-4 rounded-2xl border transition-all ${
                        selected
                          ? 'bg-[#FF6A1A]/20 border-[#FF8A3D] shadow-[0_0_24px_rgba(255,106,26,0.28)]'
                          : 'liquid-glass hover:border-white/30'
                      }`}
                    >
                      <p className="font-bold text-sm text-white">{opt.title}</p>
                      <p className="text-[11px] text-white/65 mt-1">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <GlassInput
                  id="reg-cat"
                  label="Goods Sold Category"
                  as="select"
                  value={form.goods_category}
                  onChange={(e) => setForm({ ...form, goods_category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </GlassInput>

                <GlassInput
                  id="reg-area"
                  label="Municipal Ward / Area"
                  as="select"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                >
                  {AREAS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </GlassInput>
              </div>

              <GlassInput
                id="reg-loc"
                label="Exact Vending Location / Landmark"
                icon={MapPin}
                value={form.vending_location}
                onChange={(e) => setForm({ ...form, vending_location: e.target.value })}
                error={errors.vending_location}
                valid={form.vending_location.trim().length > 3}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <GlassInput
                  id="reg-years"
                  label="Years of Vending"
                  type="number"
                  min={0}
                  max={60}
                  value={form.years_of_vending}
                  onChange={(e) => setForm({ ...form, years_of_vending: e.target.value })}
                />
                <GlassInput
                  id="reg-upi"
                  label="UPI ID for Digital Payments (Optional)"
                  icon={Smartphone}
                  value={form.upi_id}
                  onChange={(e) => setForm({ ...form, upi_id: e.target.value })}
                  valid={form.upi_id.includes('@')}
                />
              </div>

              <GlassInput
                id="reg-desc"
                label="Describe Goods Sold"
                as="textarea"
                value={form.goods_description}
                onChange={(e) => setForm({ ...form, goods_description: e.target.value })}
              />
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              <h2 className="font-display font-bold text-xl text-white">4. {t('register.step4')}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  ['Full Name', form.full_name],
                  ['Age & Gender', `${form.age} yrs • ${form.gender}`],
                  ['ID Proof', `${form.id_proof_type} (•••• ${form.aadhaar_last4})`],
                  ['Vending Type', form.vending_type.toUpperCase()],
                  ['Category', form.goods_category],
                  ['Area & Spot', `${form.area} — ${form.vending_location}`],
                  ['Experience', `${form.years_of_vending} Years`],
                  ['UPI Handle', form.upi_id || 'Not provided'],
                ].map(([k, val]) => (
                  <div key={k} className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-white/50">{k}</p>
                    <p className="font-semibold text-white mt-0.5">{val}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#FF6A1A]/12 border border-[#FF6A1A]/35 p-4 text-xs text-white/80">
                By submitting, you confirm that your vending details are accurate under the Street Vendors Act, 2014.
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Footer */}
        <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between gap-3">
          {step > 1 ? (
            <GlassButton variant="glass" onClick={prevStep}>
              <ArrowLeft className="w-4 h-4" /> {t('register.prevBtn')}
            </GlassButton>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <GlassButton variant="primary" onClick={nextStep}>
              {t('register.nextBtn')} <ArrowRight className="w-4 h-4" />
            </GlassButton>
          ) : (
            <GlassButton variant="primary" pulse disabled={submitting} onClick={handleSubmit}>
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? 'Submitting...' : t('register.submitBtn')}
            </GlassButton>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
