import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, FileCheck2, XCircle } from 'lucide-react';

export function StatusTimeline({ status = 'submitted', rejectionReason = '', adminRemarks = '', submittedAt, reviewedAt }) {
  const isRejected = status === 'rejected';

  const steps = [
    {
      key: 'submitted',
      label: 'Submitted',
      desc: submittedAt ? `Received ${new Date(submittedAt).toLocaleDateString('en-IN')}` : 'Application logged',
      icon: FileCheck2,
    },
    {
      key: 'under_review',
      label: 'Under Review',
      desc: 'TVC field & document inspection',
      icon: Clock,
    },
    {
      key: isRejected ? 'rejected' : 'approved',
      label: isRejected ? 'Action Required' : 'Approved & COV Issued',
      desc: reviewedAt ? `Updated ${new Date(reviewedAt).toLocaleDateString('en-IN')}` : 'Final Committee Decision',
      icon: isRejected ? XCircle : Check,
    },
  ];

  const activeIdx = status === 'submitted' ? 0 : status === 'under_review' ? 1 : 2;
  const fillPercent = activeIdx === 0 ? '15%' : activeIdx === 1 ? '55%' : '100%';

  return (
    <div className="space-y-4">
      <div className="relative pt-2 pb-1">
        {/* Background track */}
        <div className="hidden sm:block absolute top-7 left-10 right-10 h-1 rounded-full bg-white/10" />
        {/* Progressive glowing fill */}
        <motion.div
          initial={{ width: '0%' }}
          animate={{ width: fillPercent }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className={`hidden sm:block absolute top-7 left-10 h-1 rounded-full ${
            isRejected
              ? 'bg-gradient-to-r from-[#FF6A1A] to-[#FF5A5F]'
              : 'bg-gradient-to-r from-[#FF6A1A] to-[#3DDC97]'
          }`}
          style={{ maxWidth: 'calc(100% - 5rem)' }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-10">
          {steps.map((step, idx) => {
            const done = idx < activeIdx || (idx === activeIdx && status === 'approved');
            const current = idx === activeIdx && status !== 'approved';
            const StepIcon = step.icon;

            const circleColor = isRejected && idx === 2
              ? 'bg-[#FF5A5F]/25 border-[#FF5A5F] text-[#FF5A5F] shadow-[0_0_20px_rgba(255,90,95,0.45)]'
              : done
                ? 'bg-[#3DDC97]/25 border-[#3DDC97] text-[#3DDC97] shadow-[0_0_18px_rgba(61,220,151,0.4)]'
                : current
                  ? 'bg-[#FF6A1A]/30 border-[#FF8A3D] text-[#FF8A3D] shadow-[0_0_22px_rgba(255,106,26,0.55)]'
                  : 'bg-white/5 border-white/15 text-white/40';

            return (
              <div key={step.key} className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
                <div className="relative">
                  {current && (
                    <span className="absolute inset-0 rounded-2xl bg-[#FF6A1A]/40 animate-ping" />
                  )}
                  <div
                    className={`relative w-11 h-11 rounded-2xl border flex items-center justify-center backdrop-blur-xl transition-all ${circleColor}`}
                  >
                    <StepIcon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{step.label}</p>
                  <p className="text-xs text-white/60">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isRejected && rejectionReason && (
        <div className="rounded-2xl bg-[#FF5A5F]/15 border border-[#FF5A5F]/40 p-4 text-sm text-white">
          <p className="font-bold text-[#FF5A5F] mb-1">Rejection Reason:</p>
          <p className="text-white/85">{rejectionReason}</p>
        </div>
      )}

      {!isRejected && adminRemarks && (
        <div className="rounded-2xl bg-white/[0.04] border border-white/15 p-3.5 text-xs text-white/75">
          <span className="font-semibold text-[#FF8A3D]">Committee Remarks: </span>
          {adminRemarks}
        </div>
      )}
    </div>
  );
}
