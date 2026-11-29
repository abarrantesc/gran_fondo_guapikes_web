/** Marca de dato sin confirmar. Texto, no solo color. */
export default function Pendiente({ children = 'Por confirmar', tone = 'light' }) {
  const cls = tone === 'dark' ? 'border-white/60 text-white' : 'border-carbon/40 bg-white text-carbon';
  return <span className={`inline-block rounded border border-dashed px-2 py-0.5 text-sm font-semibold ${cls}`}>{children}</span>;
}
