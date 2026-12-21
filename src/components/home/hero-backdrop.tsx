/**
 * Cinematic fallback backdrop used until the admin uploads a hero photograph.
 * Pure CSS/SVG: no network request, no layout shift.
 */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_70%_35%,rgba(200,169,107,0.22)_0%,rgba(13,14,17,0)_60%),radial-gradient(60%_50%_at_15%_90%,rgba(58,62,71,0.55)_0%,rgba(13,14,17,0)_70%)]" />
      <svg
        className="absolute inset-x-0 bottom-0 h-[62%] w-full"
        viewBox="0 0 1600 600"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c8a96b" stopOpacity="0" />
            <stop offset="1" stopColor="#c8a96b" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="road-dim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.14" />
          </linearGradient>
        </defs>
        {/* perspective road lines converging to the horizon */}
        <path d="M800 40 L120 600" stroke="url(#road-dim)" strokeWidth="1.2" fill="none" />
        <path d="M800 40 L1480 600" stroke="url(#road-dim)" strokeWidth="1.2" fill="none" />
        <path d="M800 40 L520 600" stroke="url(#road)" strokeWidth="1.4" fill="none" />
        <path d="M800 40 L1080 600" stroke="url(#road)" strokeWidth="1.4" fill="none" />
        <path d="M800 40 L800 600" stroke="url(#road)" strokeWidth="2" strokeDasharray="22 26" fill="none" className="motion-safe:animate-[dash_2.4s_linear_infinite]" />
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,14,17,0.65)_0%,rgba(13,14,17,0)_30%,rgba(13,14,17,0)_60%,rgba(13,14,17,0.9)_100%)]" />
      <div className="absolute inset-0 opacity-[0.035] [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22><filter id=%22n%22><feTurbulence baseFrequency=%220.9%22 numOctaves=%222%22/></filter><rect width=%22120%22 height=%22120%22 filter=%22url(%23n)%22/></svg>')]" />
      <style>{`@keyframes dash { to { stroke-dashoffset: -48; } }`}</style>
    </div>
  );
}
