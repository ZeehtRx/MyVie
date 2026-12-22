export default function Loading() {
  return (
    <div
      className="container-x flex min-h-[52vh] flex-col items-center justify-center py-20 text-center"
      role="status"
      aria-live="polite"
    >
      <p className="pulse-dot font-display text-4xl font-extrabold tracking-[0.04em] uppercase">
        MyVie<span className="text-accent">.</span>
      </p>
      <p className="mt-3 font-mono text-[10px] font-medium tracking-[0.2em] text-muted uppercase">
        Menyusun program bioskop…
      </p>
    </div>
  );
}
