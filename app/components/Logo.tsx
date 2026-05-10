type LogoProps = {
  className?: string;
  showWordmark?: boolean;
};

export default function Logo({ className = "", showWordmark = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative h-9 w-9 shrink-0">
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 shadow-lg shadow-blue-500/30" />
        <div className="absolute inset-[1.5px] rounded-[10px] bg-gradient-to-br from-slate-950 to-slate-900 flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="pulse-grad" x1="0" y1="0" x2="24" y2="24">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="55%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <path
              d="M3 12h3l2-5 4 10 2-7 2 4h5"
              stroke="url(#pulse-grad)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      {showWordmark && (
        <span className="text-lg font-semibold tracking-tight text-white">
          Pulse
          <span className="ml-0.5 text-blue-400">.</span>
        </span>
      )}
    </div>
  );
}
