import React, { useEffect, useState } from 'react';
import { Landmark, Sparkles, CheckCircle2, XCircle, ExternalLink, FileText } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/glass/GlassCard';
import { GlassButton } from '../components/glass/GlassButton';
import { GlassInput } from '../components/glass/GlassInput';
import { GlassIconTile } from '../components/glass/GlassIconTile';
import { GlassSkeleton } from '../components/glass/GlassSkeleton';

export function VendorSchemesPage() {
  const { vendor } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [checkedOnce, setCheckedOnce] = useState(false);

  const [quiz, setQuiz] = useState({
    age: vendor?.age || 32,
    hasApprovedCov: vendor?.status === 'approved',
    yearsOfVending: vendor?.years_of_vending || 3,
    vendingType: vendor?.vending_type || 'stationary',
    usesUpi: Boolean(vendor?.upi_id) || true,
    sellsFood: vendor?.goods_category === 'Street Food & Tea',
  });

  useEffect(() => {
    apiRequest('/schemes')
      .then((res) => setSchemes(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  const runEligibilityCheck = async (e) => {
    e.preventDefault();
    setChecking(true);
    try {
      const res = await apiRequest('/schemes/check-eligibility', {
        method: 'POST',
        body: JSON.stringify(quiz),
      });
      setSchemes(res.items || []);
      setCheckedOnce(true);
      showToast(`Found ${res.matchedCount} schemes matching your profile!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-8 pb-14 pt-2">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#FF8A3D]">Welfare & Credit Support</p>
        <h1 className="font-display font-bold text-3xl text-white">{t('schemes.title')}</h1>
        <p className="text-sm text-white/65">{t('schemes.subtitle')}</p>
      </div>

      {/* Scheme Eligibility Checker Quiz */}
      <GlassCard tilt={false} className="p-7 sm:p-8 relative z-20">
        <div className="flex items-center gap-3 mb-6">
          <GlassIconTile icon={Sparkles} active size="md" />
          <div>
            <h2 className="font-display font-bold text-xl text-white">{t('schemes.checkerTitle')}</h2>
            <p className="text-xs text-white/65">Answer 6 quick questions to see every scheme you qualify for</p>
          </div>
        </div>

        <form onSubmit={runEligibilityCheck} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-end">
          <GlassInput
            id="quiz-age"
            label="Your Age"
            type="number"
            min={18}
            max={80}
            value={quiz.age}
            onChange={(e) => setQuiz({ ...quiz, age: Number(e.target.value) })}
          />
          <GlassInput
            id="quiz-years"
            label="Years of Vending"
            type="number"
            min={0}
            max={50}
            value={quiz.yearsOfVending}
            onChange={(e) => setQuiz({ ...quiz, yearsOfVending: Number(e.target.value) })}
          />
          <GlassInput
            id="quiz-type"
            label="Vending Type"
            as="select"
            value={quiz.vendingType}
            onChange={(e) => setQuiz({ ...quiz, vendingType: e.target.value })}
          >
            <option value="stationary">Stationary Stall</option>
            <option value="mobile">Mobile Pushcart</option>
          </GlassInput>

          {[
            { key: 'hasApprovedCov', label: 'Have Approved COV / TVC Letter' },
            { key: 'usesUpi', label: 'Accept Digital UPI Payments' },
            { key: 'sellsFood', label: 'Sell Street Food / Tea / Beverages' },
          ].map((chk) => (
            <label
              key={chk.key}
              className="liquid-glass rounded-2xl px-4 py-3.5 flex items-center gap-3 cursor-pointer hover:border-[#FF8A3D]/50 transition-colors"
            >
              <input
                type="checkbox"
                checked={quiz[chk.key]}
                onChange={(e) => setQuiz({ ...quiz, [chk.key]: e.target.checked })}
                className="w-4 h-4 accent-[#FF6A1A]"
              />
              <span className="text-xs font-semibold text-white/90">{chk.label}</span>
            </label>
          ))}

          <div className="sm:col-span-2 lg:col-span-3 flex justify-end pt-1">
            <GlassButton type="submit" variant="primary" size="md" pulse disabled={checking}>
              <Sparkles className="w-4 h-4" />
              {checking ? 'Checking...' : t('schemes.checkBtn')}
            </GlassButton>
          </div>
        </form>
      </GlassCard>

      {/* Schemes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <GlassSkeleton className="h-64 rounded-[28px]" />
          <GlassSkeleton className="h-64 rounded-[28px]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {schemes.map((s, idx) => (
            <GlassCard key={s.id} delay={idx * 0.05} className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <GlassIconTile icon={Landmark} active size="md" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF8A3D]">
                        {s.category} • {s.max_benefit_amount}
                      </span>
                      <h3 className="font-display font-bold text-lg text-white leading-snug">{s.title}</h3>
                    </div>
                  </div>
                  {checkedOnce && (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 ${
                        s.eligible
                          ? 'bg-[#3DDC97]/20 text-[#3DDC97] border-[#3DDC97]/40'
                          : 'bg-[#FF5A5F]/15 text-[#FF5A5F] border-[#FF5A5F]/35'
                      }`}
                    >
                      {s.eligible ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {s.eligible ? 'ELIGIBLE' : 'NOT MATCHED'}
                    </span>
                  )}
                </div>

                <p className="text-xs font-semibold text-white/85 bg-white/[0.05] rounded-2xl p-3 border border-white/10">
                  {s.benefit_summary}
                </p>

                <p className="text-xs text-white/65 leading-relaxed">{s.description}</p>

                {checkedOnce && s.reasons?.length > 0 && (
                  <div className="text-xs space-y-1 pt-1">
                    {s.reasons.map((r) => (
                      <p key={r} className={s.eligible ? 'text-[#3DDC97]' : 'text-[#FFC145]'}>
                        • {r}
                      </p>
                    ))}
                  </div>
                )}

                <div className="pt-1">
                  <p className="text-[11px] font-bold text-white/75 flex items-center gap-1 mb-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#FF8A3D]" /> Required Documents:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {s.documents_required?.map((doc) => (
                      <span
                        key={doc}
                        className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[10px] text-white/75"
                      >
                        {doc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-white/50 truncate pr-2">{s.ministry}</span>
                {s.apply_url && (
                  <a
                    href={s.apply_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#FF8A3D] hover:underline shrink-0"
                  >
                    Official Portal <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
