import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Send, X, Sparkles } from 'lucide-react';
import { GlassIconTile } from '../glass/GlassIconTile';

const FAQ_RULES = [
  {
    keywords: ['register', 'apply', 'signup', 'form', 'cov', 'certificate'],
    reply:
      'To register: click "Login" → sign in with your 10-digit mobile number & Demo OTP → fill the 4-step registration form (personal info, photo, ID proof, vending zone). Once approved by the TVC Officer, your Certificate of Vending PDF and QR ID Card unlock automatically!',
  },
  {
    keywords: ['otp', 'login', 'password', 'demo'],
    reply:
      'In Demo Mode, enter any 10-digit mobile (e.g. 9876543210 for Ramesh Kumar) and the OTP appears right on screen (or use 123456). For Officer/Admin login, use admin@vendorportal.gov.in / Admin@123.',
  },
  {
    keywords: ['svanidhi', 'loan', 'scheme', 'insurance', 'pension', 'money'],
    reply:
      'Under PM SVANidhi, approved vendors can get collateral-free loans starting at ₹10,000 up to ₹50,000 with 7% interest subsidy. Visit the Schemes page to run the 30-second Eligibility Checker quiz!',
  },
  {
    keywords: ['qr', 'verify', 'scan', 'upi', 'pay'],
    reply:
      'Anyone can scan a vendor QR or enter their ID (like SV-BLR-2026-0001) on the Verify QR page to check authenticity, validity dates, and pay the vendor directly via their UPI QR.',
  },
  {
    keywords: ['complaint', 'harass', 'evict', 'fee', 'grievance', 'help'],
    reply:
      'Under Section 3(3) of the Street Vendors Act 2014, surveyed/registered vendors cannot be arbitrarily evicted. Go to Vendor Portal → Grievances to file a harassment, eviction threat, or fee issue ticket.',
  },
  {
    keywords: ['zone', 'map', 'green', 'red', 'amber', 'restricted'],
    reply:
      'Green zones are open for vending, Amber zones allow time-restricted vending, and Red corridors are strict No-Vending areas (like transit forecourts). Explore live wards on the Zone Map page.',
  },
];

function findReply(input) {
  const lower = input.toLowerCase();
  for (const rule of FAQ_RULES) {
    if (rule.keywords.some((k) => lower.includes(k))) {
      return rule.reply;
    }
  }
  return 'I can help with Vendor Registration, Demo OTP Login, QR Verification, Certificate of Vending, Vending Zones, Grievances, and PM SVANidhi Schemes. Try tapping one of the quick questions below!';
}

export function HelpChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      text: 'Namaste! I am Sahayak, your Street Vendor Portal assistant. Ask me about registration, QR IDs, schemes, or grievances.',
    },
  ]);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg = { id: Date.now(), from: 'user', text: trimmed };
    const botMsg = { id: Date.now() + 1, from: 'bot', text: findReply(trimmed) };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return (
    <div className="fixed bottom-24 min-[900px]:bottom-6 right-4 sm:right-6 z-40 max-w-[calc(100vw-2rem)]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.9, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 18, scale: 0.92, filter: 'blur(10px)' }}
            transition={{ type: 'spring', stiffness: 340, damping: 26 }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-96 liquid-glass-dark rounded-[28px] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.75)]"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-[#FF6A1A]/30 to-[#E84A00]/15 border-b border-white/15 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GlassIconTile icon={Bot} size="sm" active />
                <div>
                  <p className="text-sm font-bold text-white flex items-center gap-1">
                    Sahayak Helpdesk <Sparkles className="w-3.5 h-3.5 text-[#FF8A3D]" />
                  </p>
                  <p className="text-[11px] text-white/65">Instant Portal Guide</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close help assistant"
                className="text-white/60 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="h-64 overflow-y-auto p-4 space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.from === 'user'
                        ? 'bg-gradient-to-r from-[#FF6A1A] to-[#E84A00] text-white'
                        : 'liquid-glass text-white/90'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick chips */}
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {['How to register?', 'PM SVANidhi loan', 'Demo OTP', 'Eviction help'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#FF6A1A]/30 border border-white/15 text-white/85 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 border-t border-white/10 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 bg-white/5 border border-white/15 rounded-full px-3.5 py-2 text-xs text-white outline-none focus:border-[#FF8A3D]"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FF6A1A] to-[#E84A00] flex items-center justify-center text-white shadow-[0_0_16px_rgba(255,106,26,0.45)]"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle Sahayak help chatbot"
        className="w-13 h-13 p-3.5 rounded-full bg-gradient-to-br from-[#FF6A1A] to-[#E84A00] text-white border border-white/35 shadow-[0_10px_30px_rgba(255,106,26,0.55)] flex items-center justify-center"
      >
        {open ? <X className="w-5 h-5" /> : <Bot className="w-6 h-6" />}
      </motion.button>
    </div>
  );
}
