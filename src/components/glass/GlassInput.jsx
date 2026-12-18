import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';

export function GlassInput({
  label,
  id,
  value = '',
  onChange,
  type = 'text',
  error = '',
  valid = false,
  icon: Icon,
  as = 'input', // 'input' | 'select' | 'textarea'
  children,
  className = '',
  required = false,
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const wrapperRef = useRef(null);

  // Extract <option> children for dark glass custom select menu
  const selectOptions = useMemo(() => {
    if (as !== 'select') return [];
    const list = [];
    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child) && child.type === 'option') {
        list.push({
          value: String(child.props.value ?? ''),
          label: child.props.children,
        });
      }
    });
    return list;
  }, [as, children]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setDropdownOpen(false);
        setFocused(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [dropdownOpen]);

  const selectedOption = selectOptions.find((o) => o.value === String(value ?? '')) || selectOptions[0];
  const hasValue = String(value ?? '').length > 0 || as === 'select';
  const isFloating = focused || hasValue;

  const baseInputClasses =
    'w-full bg-transparent text-white text-sm leading-tight outline-none placeholder-transparent disabled:opacity-60';

  const borderGlowClass = error
    ? 'border-[#FF5A5F]/70 shadow-[0_0_0_2px_rgba(255,90,95,0.28)]'
    : focused || dropdownOpen
      ? 'border-[#FF8A3D]/80 shadow-[0_0_0_3px_rgba(255,106,26,0.28),0_12px_30px_rgba(255,106,26,0.14)]'
      : 'hover:border-white/30';

  return (
    <motion.div
      ref={wrapperRef}
      animate={error ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      className={`relative w-full ${dropdownOpen ? 'z-[75]' : 'z-10'} ${className}`}
    >
      {as === 'select' ? (
        <div className="relative">
          <button
            id={id}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            onClick={() => {
              setDropdownOpen((prev) => !prev);
              setFocused((prev) => !prev);
            }}
            className={`liquid-glass w-full h-[52px] rounded-2xl px-4 pr-10 flex items-center gap-3 text-left transition-all duration-200 cursor-pointer ${borderGlowClass}`}
          >
            {Icon && (
              <span className="liquid-glass rounded-xl w-8 h-8 flex items-center justify-center text-white/70 shrink-0">
                <Icon className="w-4 h-4" strokeWidth={1.75} />
              </span>
            )}

            <div className="min-w-0 flex-1 flex flex-col justify-center">
              {label && (
                <span className="text-[11px] font-semibold tracking-wide text-[#FF8A3D] leading-none mb-1 truncate">
                  {label}
                  {required ? ' *' : ''}
                </span>
              )}
              <span className="text-sm text-white font-medium leading-none truncate">
                {selectedOption?.label ?? value}
              </span>
            </div>

            <ChevronDown
              className={`w-4 h-4 text-white/75 absolute right-4 top-1/2 -translate-y-1/2 transition-transform duration-200 pointer-events-none ${
                dropdownOpen ? 'rotate-180 text-[#FF8A3D]' : ''
              }`}
              strokeWidth={1.75}
            />
          </button>

          <AnimatePresence>
            {dropdownOpen && (
              <motion.ul
                role="listbox"
                aria-labelledby={id}
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="absolute left-0 right-0 top-[calc(100%+8px)] z-[85] liquid-glass-dark rounded-2xl p-1.5 max-h-60 overflow-y-auto shadow-[0_24px_60px_rgba(0,0,0,0.85)] border border-white/20"
              >
                {selectOptions.map((opt) => {
                  const isSelected = opt.value === String(value ?? '');
                  return (
                    <li key={opt.value} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        onClick={() => {
                          onChange?.({ target: { value: opt.value } });
                          setDropdownOpen(false);
                          setFocused(false);
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl text-left text-sm flex items-center justify-between gap-2 transition-colors ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#FF6A1A]/35 to-[#E84A00]/25 text-white font-semibold'
                            : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-[#FF8A3D] shrink-0" strokeWidth={2} />}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div
          className={`liquid-glass rounded-2xl px-4 flex items-center gap-3 transition-all duration-200 ${
            as === 'textarea' ? 'min-h-[104px] py-3 items-start' : 'h-[52px]'
          } ${borderGlowClass}`}
        >
          {Icon && (
            <span
              className={`liquid-glass rounded-xl w-8 h-8 flex items-center justify-center text-white/70 shrink-0 ${
                as === 'textarea' ? 'mt-1' : ''
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.75} />
            </span>
          )}

          <div className="relative flex-1 min-w-0 flex flex-col justify-center">
            {label && (
              <label
                htmlFor={id}
                className={`pointer-events-none transition-all duration-200 truncate ${
                  isFloating || as === 'textarea'
                    ? 'text-[11px] font-semibold tracking-wide text-[#FF8A3D] leading-none mb-1'
                    : 'absolute left-0 top-1/2 -translate-y-1/2 text-sm text-white/55'
                }`}
              >
                {label}
                {required ? ' *' : ''}
              </label>
            )}

            {as === 'textarea' ? (
              <textarea
                id={id}
                value={value}
                onChange={onChange}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className={`${baseInputClasses} min-h-[68px] resize-y leading-relaxed`}
                {...props}
              />
            ) : (
              <input
                id={id}
                type={type}
                value={value}
                onChange={onChange}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className={`${baseInputClasses} ${isFloating ? 'h-5' : 'h-6'}`}
                {...props}
              />
            )}
          </div>

          {/* Animated drawn SVG checkmark when valid */}
          {valid && !error && (
            <svg
              className="w-5 h-5 text-[#3DDC97] shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-label="Valid input"
            >
              <motion.path
                d="M5 13l4 4L19 7"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </svg>
          )}
        </div>
      )}

      {error && (
        <p className="mt-1.5 px-2 text-xs font-medium text-[#FF5A5F]" role="alert">
          {error}
        </p>
      )}
    </motion.div>
  );
}
