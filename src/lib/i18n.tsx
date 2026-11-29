import { createContext, useContext, useState, type ReactNode } from 'react';
import { Languages } from 'lucide-react';

type Ctx = { showEn: boolean; toggle: () => void };
const BiCtx = createContext<Ctx>({ showEn: false, toggle: () => {} });

export function BilingualProvider({ children }: { children: ReactNode }) {
  const [showEn, setShowEn] = useState(false);
  return <BiCtx.Provider value={{ showEn, toggle: () => setShowEn((v) => !v) }}>{children}</BiCtx.Provider>;
}

export const useBilingual = () => useContext(BiCtx);

/**
 * A bilingual mathematical term. Always shows the Sinhala term; the English
 * term appears inline when the global toggle is on, or on hover.
 */
export function T({ si, en, className = '' }: { si: string; en: string; className?: string }) {
  const { showEn } = useBilingual();
  return (
    <span className={`group/term relative inline ${className}`} title={en}>
      <span>{si}</span>
      <span
        className={`ml-1 align-baseline font-serifSi text-[0.78em] italic tracking-wide text-teal transition-opacity duration-200 ${
          showEn ? 'inline opacity-90' : 'hidden opacity-0 group-hover/term:inline group-hover/term:opacity-90'
        }`}
      >
        ({en})
      </span>
    </span>
  );
}

export function BilingualToggle({ compact = false }: { compact?: boolean }) {
  const { showEn, toggle } = useBilingual();
  return (
    <button
      onClick={toggle}
      className={`btn ${showEn ? 'btn-on' : ''} ${compact ? '' : 'px-3 py-2'}`}
      title="සිංහල ⇄ English mathematical terms"
    >
      <Languages size={14} />
      <span>{showEn ? 'EN පෙන්වයි' : 'EN නාම'}</span>
    </button>
  );
}
