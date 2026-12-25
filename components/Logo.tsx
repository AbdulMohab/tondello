import { BOX, LETTERS, PIE, SLICE } from '@/lib/logo';

// One colour, taken from the text around it.
export default function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={BOX} fill="currentColor" role="img" aria-label="Tondello">
      {LETTERS.map((d: string, i: number) => <path key={i} d={d} className="l" style={{ '--i': i } as React.CSSProperties} />)}
      <g className="l" style={{ '--i': 7 } as React.CSSProperties}><path d={PIE} fillRule="evenodd" /><path d={SLICE} fillRule="evenodd" className="logo-slice" /></g>
    </svg>
  );
}
