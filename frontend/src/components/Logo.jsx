// The Sentrix mark (the glossy S ribbon) with the wordmark beside it.
// The image lives in the public folder, so it is served at /sentrix-mark.png
export default function Logo({ height = 34, showWordmark = true }) {
  return (
    <div className="flex items-center gap-3">
      <img
        src="/sentrix-mark.png"
        alt={showWordmark ? "" : "Sentrix"}
        style={{ height }}
        className="w-auto select-none"
        draggable="false"
      />
      {showWordmark && (
        <span className="text-sm font-semibold tracking-[0.28em] text-mist-100">SENTRIX</span>
      )}
    </div>
  );
}