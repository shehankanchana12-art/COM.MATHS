import { useMemo } from 'react';
import katex from 'katex';

/** Inline KaTeX with graceful fallback. */
export function M({ tex, block = false }: { tex: string; block?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: block,
        throwOnError: false,
        strict: false,
        trust: true,
        output: 'html',
      });
    } catch {
      return tex;
    }
  }, [tex, block]);
  return <span className={block ? 'block w-full' : 'inline'} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Renders mixed Sinhala text and math: anything between $...$ is typeset
 * with KaTeX, the rest is plain text.
 */
export function MathText({ text, className = '' }: { text: string; className?: string }) {
  const parts = useMemo(() => text.split(/(\$[^$]+\$)/g).filter(Boolean), [text]);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.startsWith('$') && p.endsWith('$') && p.length > 2 ? (
          <M key={i} tex={p.slice(1, -1)} />
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  );
}
