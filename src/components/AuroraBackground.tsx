export function AuroraBackground({ subtle = false }: { subtle?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F8FAFF] transition-colors duration-300 dark:bg-[#0E1320]"
    >
      <div
        className={`aurora-blob-a absolute -left-24 -top-24 h-[440px] w-[440px] rounded-full blur-3xl ${
          subtle ? 'opacity-35 dark:opacity-18' : 'opacity-60 dark:opacity-25'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(186,230,253,0.85) 0%, rgba(219,234,254,0.45) 55%, transparent 75%)',
        }}
      />
      <div
        className={`aurora-blob-b absolute -right-24 top-1/4 h-[460px] w-[460px] rounded-full blur-3xl ${
          subtle ? 'opacity-35 dark:opacity-18' : 'opacity-60 dark:opacity-25'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(251,207,232,0.82) 0%, rgba(252,231,243,0.45) 55%, transparent 75%)',
        }}
      />
      <div
        className={`aurora-blob-a absolute bottom-0 left-1/3 h-[380px] w-[380px] rounded-full blur-3xl ${
          subtle ? 'opacity-25 dark:opacity-12' : 'opacity-45 dark:opacity-18'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(186,230,253,0.65) 0%, rgba(251,207,232,0.5) 58%, transparent 80%)',
        }}
      />
    </div>
  );
}
