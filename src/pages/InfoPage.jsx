import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ShieldCheck, ChevronDown, UserPlus, QrCode, FileCheck2, Landmark } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassButton } from '../components/glass/GlassButton';

export function InfoPage() {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState(0);

  const actHighlights = [
    {
      title: 'Section 3(3): Protection Against Arbitrary Eviction',
      desc: 'No street vendor who has been surveyed or holds a valid Certificate of Vending shall be evicted or relocated without due notice and alternative vending space.',
    },
    {
      title: 'Section 4: Mandatory Certificate of Vending (COV)',
      desc: 'Every registered vendor is entitled to a digital & physical COV specifying vending category (stationary/mobile) and designated zone.',
    },
    {
      title: 'Section 20: Town Vending Committee (TVC) & Grievance Redressal',
      desc: 'At least 40% of TVC members represent street vendors themselves, ensuring fair zone demarcation and fast dispute resolution.',
    },
  ];

  const steps = [
    { num: '01', title: 'OTP Verification', desc: 'Sign in with your 10-digit mobile number — no email or complex password needed.', icon: UserPlus },
    { num: '02', title: '4-Step Digital Form', desc: 'Upload your photo, Aadhaar/Voter ID, vending type, goods, and preferred zone.', icon: FileCheck2 },
    { num: '03', title: 'TVC Spot Inspection', desc: 'Ward Inspectors verify documents side-by-side and approve your Certificate of Vending.', icon: ShieldCheck },
    { num: '04', title: 'QR ID & Welfare Access', desc: 'Download your QR ID card & COV PDF, accept UPI payments, and apply for PM SVANidhi loans.', icon: QrCode },
  ];

  const faqs = [
    {
      q: 'Who can register on the Street Vendor Digital Registry?',
      a: 'Any person aged 18 or above selling goods or services on streets, pavements, or pushcarts (stationary or mobile) within municipal wards.',
    },
    {
      q: 'What documents are required to apply?',
      a: 'A clear photograph, an identity proof (Aadhaar Card, Voter ID, or Ration Card), and details of your vending location and goods sold.',
    },
    {
      q: 'How does the public QR verification work?',
      a: 'Every vendor gets a unique ID (e.g., SV-BLR-2026-0001) and scannable QR. Scanning it opens the public Verify page showing their live approval status, validity, and UPI payment QR.',
    },
    {
      q: 'What should I do if my application is rejected?',
      a: 'You will see the exact rejection reason on your Dashboard timeline and can immediately edit and resubmit your application without creating a new account.',
    },
    {
      q: 'How do I access PM SVANidhi micro-credit loans?',
      a: 'Once your Certificate of Vending is approved, visit the Schemes & Eligibility Checker page to see matching credit, insurance, and pension benefits.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-12">
      <div className="text-center space-y-2 pt-4">
        <div className="inline-flex items-center gap-2 liquid-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#FF8A3D]">
          <BookOpen className="w-3.5 h-3.5" /> Citizen & Vendor Knowledge Base
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">{t('info.title')}</h1>
        <p className="text-sm text-white/65 max-w-2xl mx-auto">{t('info.subtitle')}</p>
      </div>

      {/* Act Highlights */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl text-white flex items-center gap-3">
          <GlassIconTile icon={ShieldCheck} size="md" active />
          Street Vendors (Protection of Livelihood) Act, 2014 — Key Rights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {actHighlights.map((item, idx) => (
            <GlassCard key={item.title} delay={idx * 0.06} className="p-5 space-y-2">
              <span className="text-xs font-bold text-[#FF8A3D]">KEY PROVISION 0{idx + 1}</span>
              <h3 className="font-display font-bold text-base text-white">{item.title}</h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">{item.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Step-by-Step How to Register */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-white">How to Register (Step-by-Step)</h2>
          <Link to="/login">
            <GlassButton variant="primary" size="sm">Start Registration</GlassButton>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s, idx) => (
            <GlassCard key={s.num} delay={idx * 0.06} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <GlassIconTile icon={s.icon} active size="md" />
                <span className="font-display font-extrabold text-2xl text-white/20">{s.num}</span>
              </div>
              <h3 className="font-display font-bold text-base text-white">{s.title}</h3>
              <p className="text-xs text-white/65 leading-relaxed">{s.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl text-white flex items-center gap-3">
          <GlassIconTile icon={Landmark} size="md" active /> Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <GlassCard key={faq.q} tilt={false} className="p-0 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left gap-4"
                >
                  <span className="font-semibold text-sm sm:text-base text-white">{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#FF8A3D] shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 pt-1 text-sm text-white/70 border-t border-white/10">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </GlassCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}
