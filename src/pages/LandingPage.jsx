import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  QrCode,
  ShieldCheck,
  MapPin,
  Landmark,
  ArrowUpRight,
  Users,
  FileCheck2,
  CheckCircle2,
  Sparkles,
  MessageSquareWarning,
  Smartphone,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { AnimatedNumber } from '../components/glass/AnimatedNumber';

export function LandingPage() {
  const { t } = useLanguage();
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const heroFloatY = useTransform(scrollY, [0, 400], [0, prefersReduced ? 0 : -45]);
  const [stats, setStats] = useState({
    totalVendors: 35,
    approvedVendors: 22,
    totalZones: 6,
    resolvedComplaints: 6,
  });

  useEffect(() => {
    apiRequest('/analytics/public')
      .then((res) => setStats(res))
      .catch(() => {});
  }, []);

  const statCards = [
    {
      label: t('hero.statsVendors'),
      value: stats.totalVendors,
      sub1: 'Stationary & Mobile',
      sub2: '8 Urban Wards',
      icon: Users,
      to: '/verify',
      accent: 'text-[#FF8A3D]',
    },
    {
      label: t('hero.statsApproved'),
      value: stats.approvedVendors,
      sub1: 'QR Verified IDs',
      sub2: '2-Year Validity',
      icon: FileCheck2,
      to: '/verify?id=SV-BLR-2026-0001',
      accent: 'text-[#3DDC97]',
    },
    {
      label: t('hero.statsZones'),
      value: stats.totalZones,
      sub1: 'Geo-Tagged Bays',
      sub2: 'Live Capacity',
      icon: MapPin,
      to: '/zones',
      accent: 'text-[#FFC145]',
    },
    {
      label: t('hero.statsResolved'),
      value: stats.resolvedComplaints,
      sub1: 'Fast TVC Action',
      sub2: 'Sec 3(3) Shield',
      icon: CheckCircle2,
      to: '/info',
      accent: 'text-[#3DDC97]',
    },
  ];

  const pillars = [
    {
      title: 'OTP Registration & Digital ID',
      desc: '4-step mobile-friendly registration with instant QR Digital ID Card and official PDF Certificate of Vending.',
      icon: QrCode,
      motionType: 'qr',
      to: '/login',
    },
    {
      title: 'Public QR & UPI Verification',
      desc: 'Citizens and inspectors scan any vendor QR to verify authenticity and pay directly via their UPI QR.',
      icon: Smartphone,
      motionType: 'default',
      to: '/verify',
    },
    {
      title: 'Interactive Vending Zone Map',
      desc: 'Color-coded OpenStreetMap view of approved Green, time-restricted Amber, and Red No-Vending zones.',
      icon: MapPin,
      motionType: 'default',
      to: '/zones',
    },
    {
      title: 'PM SVANidhi & Welfare Schemes',
      desc: 'Explore micro-credit loans up to ₹50,000, insurance, and pension schemes with an instant eligibility quiz.',
      icon: Landmark,
      motionType: 'default',
      to: '/vendor/schemes',
    },
    {
      title: 'Grievance & Anti-Eviction Desk',
      desc: 'Report harassment, eviction threats, or fee disputes with real-time ward inspector updates.',
      icon: MessageSquareWarning,
      motionType: 'bell',
      to: '/vendor/complaints',
    },
    {
      title: 'Street Vendors Act 2014 Guide',
      desc: 'Learn your legal rights, step-by-step registration instructions, and answers in EN, हिंदी & ಕನ್ನಡ.',
      icon: ShieldCheck,
      motionType: 'check',
      to: '/info',
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* HERO SECTION */}
      <section className="relative pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Headline */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24, filter: 'blur(16px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 liquid-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#FF8A3D]">
              <Sparkles className="w-3.5 h-3.5" />
              {t('hero.badge')}
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight">
              <span className="text-white block">{t('hero.titleLine1')}</span>
              <span className="animate-gradient-text block">{t('hero.titleLine2')}</span>
              <span className="text-white/95 block">{t('hero.titleLine3')}</span>
            </h1>

            <p className="text-base sm:text-lg text-white/70 max-w-2xl leading-relaxed">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/login">
                <GlassButton variant="primary" size="lg" pulse>
                  <ShieldCheck className="w-5 h-5" />
                  {t('hero.ctaVendor')}
                </GlassButton>
              </Link>
              <Link to="/verify">
                <GlassButton variant="glass" size="lg">
                  <QrCode className="w-5 h-5 text-[#FF8A3D]" />
                  {t('hero.ctaVerify')}
                </GlassButton>
              </Link>
              <Link to="/zones">
                <GlassButton variant="ghost" size="lg">
                  <MapPin className="w-4 h-4 text-[#3DDC97]" />
                  {t('hero.ctaZones')}
                </GlassButton>
              </Link>
            </div>
          </motion.div>

          {/* Right Floating 3D-Style Liquid Glass Showcase */}
          <motion.div style={{ y: heroFloatY }} className="lg:col-span-5 relative py-5 flex items-center justify-center">
            {/* Floating Status Chip Top-Left */}
            <motion.div
              animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute top-0 left-0 z-20 liquid-glass-dark rounded-2xl px-3.5 py-2.5 items-center gap-2.5"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#3DDC97] shadow-[0_0_10px_#3DDC97]" />
              <div>
                <p className="text-[11px] font-bold text-white">COV-2026-0001</p>
                <p className="text-[10px] text-[#3DDC97]">Approved & Protected</p>
              </div>
            </motion.div>

            {/* Center 3D Glass Preview ID Card */}
            <GlassCard lens className="w-full max-w-md p-6 liquid-lens-edge">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <GlassIconTile icon={ShieldCheck} active size="md" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#FF8A3D]">
                      Digital Vendor Pass
                    </p>
                    <p className="text-[11px] text-white/60">SV-BLR-2026-0001</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#3DDC97]/20 border border-[#3DDC97]/40 text-[#3DDC97] text-[11px] font-bold shrink-0">
                  VERIFIED
                </span>
              </div>

              <div className="flex items-center gap-4 py-3 border-y border-white/10">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF6A1A]/40 to-[#7A2A10]/60 border border-white/25 flex items-center justify-center text-2xl font-display font-bold shrink-0">
                  RK
                </div>
                <div className="space-y-1 min-w-0">
                  <h2 className="font-display font-bold text-lg text-white truncate">Ramesh Kumar</h2>
                  <p className="text-xs text-white/70 truncate">Fruits & Vegetables • Stationary</p>
                  <p className="text-xs text-[#FF8A3D] flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" /> Malleshwaram 8th Cross
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-white/50">UPI Digital Pay</p>
                  <p className="text-xs font-mono text-white/90">rameshkumar@okicici</p>
                </div>
                <Link to="/verify?id=SV-BLR-2026-0001">
                  <GlassIconTile icon={QrCode} active motionType="qr" size="lg" />
                </Link>
              </div>
            </GlassCard>

            {/* Floating Bottom-Right Scheme Chip */}
            <motion.div
              animate={prefersReduced ? undefined : { y: [0, 8, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute bottom-0 right-0 z-20 liquid-glass-dark rounded-2xl px-3.5 py-2.5 items-center gap-2.5"
            >
              <GlassIconTile icon={Landmark} size="sm" active />
              <div>
                <p className="text-[11px] font-bold text-white">PM SVANidhi Ready</p>
                <p className="text-[10px] text-white/65">Up to ₹50,000 Micro-Credit</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* LIVE STATS ROW (Icon Tile + Big Number + 2 Sub-stats + Notched Top-Right Arrow) */}
      <section aria-label="Portal Live Statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {statCards.map((card, i) => (
            <Link key={card.label} to={card.to} className="block group">
              <GlassCard delay={i * 0.06} className="p-5 h-full">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <GlassIconTile icon={card.icon} active size="lg" />
                    <span className="text-xs font-semibold text-white/75">{card.label}</span>
                  </div>
                  <span className="liquid-glass rounded-xl p-1.5 text-white/65 group-hover:text-[#FF8A3D] group-hover:border-[#FF8A3D]/50 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                <div className={`mt-5 font-display font-extrabold text-4xl tracking-tight ${card.accent}`}>
                  <AnimatedNumber value={card.value} />
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/60">
                  <span>{card.sub1}</span>
                  <span className="text-white/80 font-medium">{card.sub2}</span>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>

      {/* CAPABILITIES GRID */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF8A3D]">One Unified Platform</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              Everything Vendors, Officers & Citizens Need
            </h2>
          </div>
          <Link to="/info" className="text-sm font-semibold text-[#FF8A3D] hover:underline inline-flex items-center gap-1">
            Read Step-by-Step Guide <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pillars.map((item, idx) => (
            <Link key={item.title} to={item.to} className="block group">
              <GlassCard delay={idx * 0.05} className="p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <GlassIconTile icon={item.icon} active motionType={item.motionType} size="md" />
                    <span className="liquid-glass rounded-full p-2 text-white/55 group-hover:text-[#FF8A3D] transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-white/65 leading-relaxed">{item.desc}</p>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
