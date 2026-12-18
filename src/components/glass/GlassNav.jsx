import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Home,
  QrCode,
  MapPin,
  BookOpen,
  LayoutDashboard,
  MessageSquareWarning,
  Landmark,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  FileCheck2,
  Users,
  Megaphone,
  UserPlus,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { apiRequest } from '../../utils/api';
import { GlassIconTile } from './GlassIconTile';

export function GlassNav() {
  const { user, vendor, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const isOfficer = user && ['admin', 'officer'].includes(user.role);
  const isVendor = user && user.role === 'vendor';

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    apiRequest('/notifications')
      .then((res) => {
        setNotifications(res.items || []);
        setUnreadCount(res.unreadCount || 0);
      })
      .catch(() => {});
  }, [user, location.pathname]);

  const markAllRead = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch {}
  };

  const publicLinks = [
    { to: '/', label: t('nav.home'), icon: Home, motion: 'home' },
    { to: '/verify', label: t('nav.verify'), icon: QrCode, motion: 'qr' },
    { to: '/zones', label: t('nav.zones'), icon: MapPin, motion: 'default' },
    { to: '/info', label: t('nav.info'), icon: BookOpen, motion: 'default' },
  ];

  const vendorLinks = [
    { to: '/vendor/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard, motion: 'home' },
    { to: '/register', label: t('nav.register'), icon: UserPlus, motion: 'default' },
    { to: '/vendor/complaints', label: t('nav.complaints'), icon: MessageSquareWarning, motion: 'default' },
    { to: '/vendor/schemes', label: t('nav.schemes'), icon: Landmark, motion: 'default' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: t('nav.adminDashboard'), icon: LayoutDashboard, motion: 'home' },
    { to: '/admin/applications', label: t('nav.adminApplications'), icon: FileCheck2, motion: 'check' },
    { to: '/admin/vendors', label: t('nav.adminVendors'), icon: Users, motion: 'default' },
    { to: '/admin/complaints', label: t('nav.adminComplaints'), icon: MessageSquareWarning, motion: 'default' },
    { to: '/admin/zones', label: t('nav.adminZones'), icon: MapPin, motion: 'default' },
    { to: '/admin/announcements', label: t('nav.adminAnnouncements'), icon: Megaphone, motion: 'bell' },
  ];

  const topTabs = isOfficer
    ? adminLinks.slice(0, 5)
    : isVendor
      ? [publicLinks[0], vendorLinks[0], vendorLinks[2], vendorLinks[3], publicLinks[1], publicLinks[2]]
      : publicLinks;

  const mobileTabs = isOfficer
    ? [
        { to: '/admin/dashboard', label: t('nav.adminDashboard'), icon: LayoutDashboard },
        { to: '/admin/applications', label: t('nav.adminApplications'), icon: FileCheck2 },
        { to: '/admin/vendors', label: t('nav.adminVendors'), icon: Users },
        { to: '/admin/zones', label: t('nav.adminZones'), icon: MapPin },
      ]
    : isVendor
      ? [
          { to: '/vendor/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
          { to: '/vendor/complaints', label: t('nav.complaints'), icon: MessageSquareWarning },
          { to: '/vendor/schemes', label: t('nav.schemes'), icon: Landmark },
          { to: '/verify', label: t('nav.verify'), icon: QrCode },
        ]
      : [
          { to: '/', label: t('nav.home'), icon: Home },
          { to: '/verify', label: t('nav.verify'), icon: QrCode },
          { to: '/zones', label: t('nav.zones'), icon: MapPin },
          { to: '/login', label: t('nav.login'), icon: ShieldCheck },
        ];

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const val = searchTerm.trim();
    if (!val) return;
    setSearchOpen(false);
    setSearchTerm('');
    if (val.toUpperCase().startsWith('SV-') || val.toUpperCase().startsWith('COV-')) {
      navigate(`/verify?id=${encodeURIComponent(val.toUpperCase())}`);
    } else if (isOfficer) {
      navigate(`/admin/vendors?q=${encodeURIComponent(val)}`);
    } else {
      navigate(`/verify?id=${encodeURIComponent(val)}`);
    }
  };

  return (
    <>
      {/* Fixed Floating Liquid Glass Top Header */}
      <header className="fixed top-3 inset-x-0 z-50 pointer-events-none">
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto mx-auto w-[min(calc(100%-32px),1280px)] h-[68px] px-3 sm:px-5 rounded-[32px] box-border liquid-glass-dark liquid-lens-edge flex items-center justify-between gap-2 sm:gap-4"
        >
          {/* Left: Hamburger Drawer Toggle (40px) + Single-line Brand */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle navigation sidebar"
              className="rounded-xl shrink-0 focus-visible:outline-none"
            >
              <GlassIconTile icon={sidebarOpen ? X : Menu} size="header" active={sidebarOpen} />
            </button>

            <Link to="/" className="hidden min-[420px]:flex items-center gap-2.5 shrink-0 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6A1A] to-[#E84A00] flex items-center justify-center shadow-[0_0_20px_rgba(255,106,26,0.5)] border border-white/30 shrink-0">
                <ShieldCheck className="w-[18px] h-[18px] text-white" strokeWidth={1.75} />
              </span>
              <div className="hidden sm:flex min-[900px]:hidden min-[1340px]:flex flex-col justify-center leading-tight min-w-0">
                <span className="font-display font-bold text-sm text-white tracking-tight whitespace-nowrap">
                  {t('brandName')}
                </span>
                <span className="hidden min-[1360px]:block text-[10px] text-white/60 whitespace-nowrap">
                  {t('brandSub')}
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Pill Tabs (hidden <900px, icons-only <1100px, full icon+label >=1100px) */}
          <div className="hidden min-[900px]:flex flex-1 min-w-0 justify-center">
            <div className="inline-flex items-center gap-0.5 xl:gap-1 bg-white/[0.04] rounded-full p-1 border border-white/10 max-w-full overflow-hidden">
              {topTabs.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    title={item.label}
                    aria-label={item.label}
                    className={`relative px-2.5 xl:px-3 py-2 rounded-full text-[13px] font-semibold leading-none whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 ${
                      active ? 'text-white' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="desktop-nav-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FF6A1A] to-[#E84A00] shadow-[0_4px_20px_rgba(255,106,26,0.55)] border border-white/30"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
                      <item.icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                      <span className="hidden min-[1100px]:inline whitespace-nowrap">{item.label}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Cluster: Equal-height 40px tiles centered on one line */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Search Tile (40px) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search vendor ID or registry"
              className="rounded-xl shrink-0"
            >
              <GlassIconTile icon={Search} size="header" motionType="search" />
            </button>

            {/* Language Switcher (40px height) */}
            <div
              className="liquid-glass h-10 rounded-full px-1 flex items-center gap-0.5 text-[11px] font-semibold shrink-0"
              role="group"
              aria-label="Language selector"
            >
              {[
                { code: 'en', label: 'EN' },
                { code: 'hi', label: 'हिं' },
                { code: 'kn', label: 'ಕನ್ನ' },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`h-8 px-2 rounded-full whitespace-nowrap flex items-center justify-center transition-all ${
                    lang === l.code
                      ? 'bg-[#FF6A1A] text-white shadow-[0_0_12px_rgba(255,106,26,0.5)]'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* Notification Bell (40px) + Dropdown / Mobile Bottom Sheet */}
            {user && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Open notifications"
                  className="relative rounded-xl block"
                >
                  <GlassIconTile icon={Bell} size="header" motionType="bell" active={unreadCount > 0} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 z-20 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF6A1A] border border-white/40 text-[10px] font-bold text-white flex items-center justify-center shadow-[0_0_10px_#FF6A1A] pointer-events-none">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <>
                      {/* Mobile backdrop */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setNotifOpen(false)}
                        className="fixed inset-0 z-[75] bg-black/55 backdrop-blur-sm sm:bg-transparent sm:backdrop-blur-none"
                      />

                      <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                        className="fixed inset-x-4 bottom-20 sm:inset-x-auto sm:bottom-auto sm:absolute sm:right-0 sm:top-[calc(100%+12px)] w-auto sm:w-[min(380px,calc(100vw-32px))] max-h-[70vh] overflow-y-auto liquid-glass-dark rounded-[28px] p-4 sm:p-5 z-[80] shadow-[0_24px_70px_rgba(0,0,0,0.8)]"
                      >
                        <div className="flex items-center justify-between gap-3 mb-3 pb-2.5 border-b border-white/10">
                          <span className="text-sm font-bold text-white truncate">
                            {t('vendor.notifications')}
                          </span>
                          <button
                            type="button"
                            onClick={markAllRead}
                            className="text-xs font-semibold text-[#FF8A3D] hover:underline shrink-0 whitespace-nowrap"
                          >
                            {t('vendor.markAllRead')}
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          {notifications.length === 0 ? (
                            <p className="text-xs text-white/55 py-6 text-center">No notifications yet.</p>
                          ) : (
                            notifications.map((n) => (
                              <button
                                key={n.id}
                                type="button"
                                onClick={() => {
                                  setNotifOpen(false);
                                  if (n.link) navigate(n.link);
                                }}
                                className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                                  n.is_read
                                    ? 'bg-white/[0.03] border-white/10 text-white/75'
                                    : 'bg-[#FF6A1A]/15 border-[#FF6A1A]/40 text-white'
                                }`}
                              >
                                <p className="text-xs font-semibold text-white whitespace-normal break-words">
                                  {n.title}
                                </p>
                                <p className="text-[11px] text-white/70 mt-1 leading-relaxed whitespace-normal break-words">
                                  {n.message}
                                </p>
                              </button>
                            ))
                          )}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* User Avatar / Login Pill (40px height) */}
            {user ? (
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={isOfficer ? '/admin/dashboard' : '/vendor/dashboard'}
                  className="liquid-glass h-10 w-10 min-[1340px]:w-auto min-[1340px]:pl-1.5 min-[1340px]:pr-3 rounded-full flex items-center justify-center gap-2 hover:border-[#FF8A3D]/50 transition-colors shrink-0"
                >
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FF6A1A] to-[#7A2A10] flex items-center justify-center text-xs font-bold shrink-0">
                    {user.full_name?.[0]?.toUpperCase() || 'U'}
                  </span>
                  <span className="hidden min-[1340px]:block text-xs font-semibold max-w-[92px] truncate whitespace-nowrap">
                    {vendor?.full_name || user.full_name}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  aria-label={t('nav.logout')}
                  title={t('nav.logout')}
                  className="hidden sm:inline-flex shrink-0"
                >
                  <GlassIconTile icon={LogOut} size="header" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="h-10 bg-gradient-to-r from-[#FF6A1A] to-[#E84A00] text-white text-xs sm:text-sm font-semibold px-4 rounded-full border border-white/30 shadow-[0_6px_20px_rgba(255,106,26,0.45)] hover:brightness-110 transition-all inline-flex items-center justify-center whitespace-nowrap shrink-0"
              >
                {t('nav.login')}
              </Link>
            )}
          </div>
        </nav>
      </header>

      {/* Collapsible Glass Sidebar Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-[65] bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={prefersReduced ? { opacity: 0 } : { x: -320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { x: -320, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="fixed top-3 left-3 bottom-3 w-[min(288px,calc(100vw-24px))] z-[70] liquid-glass-dark rounded-[28px] p-5 flex flex-col justify-between overflow-y-auto"
              aria-label="Sidebar navigation"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6A1A] to-[#E84A00] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5 text-white" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm truncate">{t('brandName')}</p>
                      <p className="text-[11px] text-white/55 truncate">TVC Digital Registry</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" className="shrink-0">
                    <GlassIconTile icon={X} size="header" />
                  </button>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/45 mb-2 px-2">
                    Public Portal
                  </p>
                  <div className="space-y-1">
                    {publicLinks.map((item) => {
                      const active = location.pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2 rounded-2xl text-sm font-medium transition-all ${
                            active
                              ? 'bg-[#FF6A1A]/20 text-[#FF8A3D] border border-[#FF6A1A]/40'
                              : 'text-white/75 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <GlassIconTile icon={item.icon} size="sm" active={active} />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {(isVendor || !user) && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/45 mb-2 px-2">
                      Vendor Portal
                    </p>
                    <div className="space-y-1">
                      {vendorLinks.map((item) => {
                        const active = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={user ? item.to : '/login'}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2 rounded-2xl text-sm font-medium transition-all ${
                              active
                                ? 'bg-[#FF6A1A]/20 text-[#FF8A3D] border border-[#FF6A1A]/40'
                                : 'text-white/75 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <GlassIconTile icon={item.icon} size="sm" active={active} />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {isOfficer && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#FF8A3D]/80 mb-2 px-2">
                      Officer Console
                    </p>
                    <div className="space-y-1">
                      {adminLinks.map((item) => {
                        const active = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2 rounded-2xl text-sm font-medium transition-all ${
                              active
                                ? 'bg-[#FF6A1A]/20 text-[#FF8A3D] border border-[#FF6A1A]/40'
                                : 'text-white/75 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <GlassIconTile icon={item.icon} size="sm" active={active} />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs text-white/60 px-2">
                  <span className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" /> Language
                  </span>
                  <span className="uppercase font-semibold text-[#FF8A3D]">{lang}</span>
                </div>
                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setSidebarOpen(false);
                      navigate('/');
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#FF5A5F]/15 border border-[#FF5A5F]/30 text-[#FF5A5F] text-xs font-semibold hover:bg-[#FF5A5F]/25 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> {t('nav.logout')}
                  </button>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Spotlight Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] bg-black/70 backdrop-blur-md flex items-start justify-center pt-24 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.form
              onSubmit={handleQuickSearch}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: -20, scale: 0.94, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="w-full max-w-lg liquid-glass-dark rounded-3xl p-4"
            >
              <div className="flex items-center gap-3">
                <GlassIconTile icon={Search} size="header" active motionType="search" />
                <input
                  autoFocus
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Enter Vendor ID (e.g. SV-BLR-2026-0001) or keyword..."
                  className="flex-1 min-w-0 bg-transparent text-white text-sm outline-none placeholder:text-white/45"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-[#FF6A1A] text-white text-xs font-semibold shrink-0"
                >
                  Go
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Pill-Shaped Liquid Glass Bottom Bar (<900px) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="min-[900px]:hidden fixed bottom-4 inset-x-0 z-50 px-3 flex justify-center pointer-events-none"
      >
        <div className="pointer-events-auto w-full max-w-md liquid-glass-dark liquid-lens-edge rounded-[32px] p-1.5 flex items-center justify-around gap-1">
          {mobileTabs.map((tab) => {
            const active = location.pathname === tab.to;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className="relative flex-1 min-w-0 py-2 px-1.5 flex flex-col items-center justify-center rounded-full"
              >
                {active && (
                  <motion.span
                    layoutId="mobile-liquid-blob"
                    transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.9 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-b from-black/75 to-[#1D120C]/90 border border-[#FF8A3D]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0_20px_rgba(255,106,26,0.35)]"
                  />
                )}
                <motion.span
                  whileTap={prefersReduced ? undefined : { scale: 0.85 }}
                  className={`relative z-10 flex flex-col items-center gap-0.5 transition-colors max-w-full ${
                    active ? 'text-[#FF8A3D]' : 'text-white/65'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${active ? 'drop-shadow-[0_0_8px_rgba(255,106,26,0.85)]' : ''}`}
                    strokeWidth={1.75}
                  />
                  <span className="text-[10px] font-semibold truncate max-w-full whitespace-nowrap">
                    {tab.label}
                  </span>
                </motion.span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
