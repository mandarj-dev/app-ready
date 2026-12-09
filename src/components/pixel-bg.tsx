/** Decorative pixel-art shape field — fixed SVG background. */
export function PixelBg() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#090b0f]"
    >
      <svg
        className="absolute inset-0 h-full w-full opacity-80"
        viewBox="0 0 1440 900"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="pixel-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M24 0H0V24"
              fill="none"
              stroke="rgba(45,212,191,0.06)"
              strokeWidth="1"
            />
          </pattern>
          <radialGradient id="wash-teal" cx="70%" cy="0%" r="55%">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="wash-blue" cx="5%" cy="95%" r="45%">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#pixel-grid)" />
        <rect width="1440" height="900" fill="url(#wash-teal)" />
        <rect width="1440" height="900" fill="url(#wash-blue)" />

        {/* Pixel square cluster — top left */}
        <g fill="#2dd4bf" opacity="0.32">
          <rect x="64" y="72" width="10" height="10" />
          <rect x="74" y="72" width="10" height="10" />
          <rect x="84" y="82" width="10" height="10" />
          <rect x="64" y="82" width="10" height="10" />
          <rect x="94" y="62" width="10" height="10" />
          <rect x="104" y="72" width="10" height="10" />
          <rect x="74" y="92" width="10" height="10" />
        </g>

        {/* Pixel diamond */}
        <g fill="#60a5fa" opacity="0.3">
          <rect x="280" y="140" width="10" height="10" />
          <rect x="270" y="150" width="10" height="10" />
          <rect x="290" y="150" width="10" height="10" />
          <rect x="260" y="160" width="10" height="10" />
          <rect x="280" y="160" width="10" height="10" />
          <rect x="300" y="160" width="10" height="10" />
          <rect x="270" y="170" width="10" height="10" />
          <rect x="290" y="170" width="10" height="10" />
          <rect x="280" y="180" width="10" height="10" />
        </g>

        {/* Pixel triangle — top right */}
        <g fill="#fbbf24" opacity="0.28">
          <rect x="1180" y="90" width="10" height="10" />
          <rect x="1170" y="100" width="10" height="10" />
          <rect x="1180" y="100" width="10" height="10" />
          <rect x="1190" y="100" width="10" height="10" />
          <rect x="1160" y="110" width="10" height="10" />
          <rect x="1170" y="110" width="10" height="10" />
          <rect x="1180" y="110" width="10" height="10" />
          <rect x="1190" y="110" width="10" height="10" />
          <rect x="1200" y="110" width="10" height="10" />
        </g>

        {/* Pixel T-block */}
        <g fill="#fb7185" opacity="0.26">
          <rect x="160" y="620" width="10" height="10" />
          <rect x="170" y="620" width="10" height="10" />
          <rect x="180" y="620" width="10" height="10" />
          <rect x="170" y="630" width="10" height="10" />
          <rect x="170" y="640" width="10" height="10" />
          <rect x="170" y="650" width="10" height="10" />
        </g>

        {/* Pixel L-block — bottom right */}
        <g fill="#2dd4bf" opacity="0.28">
          <rect x="1220" y="680" width="10" height="10" />
          <rect x="1220" y="690" width="10" height="10" />
          <rect x="1220" y="700" width="10" height="10" />
          <rect x="1230" y="700" width="10" height="10" />
          <rect x="1240" y="700" width="10" height="10" />
        </g>

        {/* Pixel ring */}
        <g fill="#60a5fa" opacity="0.24">
          <rect x="980" y="520" width="10" height="10" />
          <rect x="990" y="520" width="10" height="10" />
          <rect x="1000" y="530" width="10" height="10" />
          <rect x="1000" y="540" width="10" height="10" />
          <rect x="990" y="550" width="10" height="10" />
          <rect x="980" y="550" width="10" height="10" />
          <rect x="970" y="540" width="10" height="10" />
          <rect x="970" y="530" width="10" height="10" />
        </g>

        {/* Pixel stairs */}
        <g fill="#fbbf24" opacity="0.24">
          <rect x="520" y="700" width="10" height="10" />
          <rect x="530" y="690" width="10" height="10" />
          <rect x="540" y="680" width="10" height="10" />
          <rect x="550" y="670" width="10" height="10" />
          <rect x="560" y="660" width="10" height="10" />
        </g>

        {/* Scattered pixels */}
        <g fill="#8b93a7" opacity="0.3">
          <rect x="430" y="200" width="8" height="8" />
          <rect x="640" y="320" width="8" height="8" />
          <rect x="760" y="180" width="8" height="8" />
          <rect x="890" y="390" width="8" height="8" />
          <rect x="410" y="480" width="8" height="8" />
          <rect x="1100" y="260" width="8" height="8" />
          <rect x="300" y="560" width="8" height="8" />
          <rect x="1320" y="420" width="8" height="8" />
          <rect x="80" y="360" width="8" height="8" />
        </g>

        {/* Big soft pixel square frame */}
        <g fill="none" stroke="#2dd4bf" strokeWidth="8" opacity="0.08">
          <rect x="1080" y="320" width="48" height="48" />
          <rect x="200" y="400" width="32" height="32" />
        </g>
      </svg>
    </div>
  );
}
