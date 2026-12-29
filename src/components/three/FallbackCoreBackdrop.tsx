export default function FallbackCoreBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-obsidian"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 72% 38%, rgba(185, 28, 28, 0.22), rgba(23, 23, 23, 0) 48%), radial-gradient(circle at 20% 82%, rgba(153, 27, 27, 0.14), rgba(23, 23, 23, 0) 42%)',
        }}
      />
      <svg
        className="absolute right-[-12%] top-1/2 h-[680px] w-[680px] -translate-y-1/2 opacity-30 lg:right-[4%]"
        viewBox="0 0 600 600"
        fill="none"
      >
        <circle cx="300" cy="300" r="230" stroke="#404040" strokeWidth="1" strokeDasharray="6 8" />
        <circle cx="300" cy="300" r="165" stroke="#b91c1c" strokeWidth="1.2" strokeOpacity="0.65" />
        <circle cx="300" cy="300" r="95" stroke="#737373" strokeWidth="1" />
        <polygon
          points="300,155 426,227 426,373 300,445 174,373 174,227"
          stroke="#b91c1c"
          strokeWidth="1.4"
          strokeOpacity="0.7"
        />
        <polygon
          points="300,210 378,255 378,345 300,390 222,345 222,255"
          stroke="#e5e5e5"
          strokeWidth="1"
          strokeOpacity="0.4"
        />
        <line x1="300" y1="70" x2="300" y2="155" stroke="#b91c1c" strokeOpacity="0.55" />
        <line x1="530" y1="300" x2="426" y2="300" stroke="#b91c1c" strokeOpacity="0.55" />
        <line x1="300" y1="530" x2="300" y2="445" stroke="#b91c1c" strokeOpacity="0.55" />
        <line x1="70" y1="300" x2="174" y2="300" stroke="#b91c1c" strokeOpacity="0.55" />
        <circle cx="300" cy="70" r="6" fill="#b91c1c" />
        <circle cx="530" cy="300" r="6" fill="#e5e5e5" fillOpacity="0.7" />
        <circle cx="300" cy="530" r="6" fill="#b91c1c" />
        <circle cx="70" cy="300" r="6" fill="#e5e5e5" fillOpacity="0.7" />
      </svg>
    </div>
  );
}
