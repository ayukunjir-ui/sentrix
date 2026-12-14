
import { motion } from "motion/react";

export default function RiskMeter({
  score,
  riskLevel,
  variant = "compact",
  disclaimer,
}) {
  const numericScore = Number(score);

  if (!Number.isFinite(numericScore)) return null;

  const safeScore = Math.max(0, Math.min(100, numericScore));
  const displayScore = Math.round(safeScore);

  const level =
    riskLevel ||
    (safeScore >= 60
      ? "High risk"
      : safeScore >= 25
        ? "Moderate risk"
        : "Few risk signals found");

  const palette =
    safeScore >= 60
      ? {
          color: "#ff6b6b",
          label: "High risk",
          description: "Several significant risk signals were identified.",
        }
      : safeScore >= 25
        ? {
            color: "#f5b042",
            label: "Moderate risk",
            description: "Some risk signals require further review.",
          }
        : {
            color: "#22d3ee",
            label: "Few risk signals found",
            description: "Only a limited number of risk signals were identified.",
          };

  const isDetailed = variant === "detailed";

  return (
    <div className="rounded-2xl border border-ink-700 bg-ink-950/70 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.22em] text-signal-400">
            WEBSITE RISK SCORE
          </p>
          <p className="mt-1 text-xs text-mist-500">
            Automated security assessment
          </p>
        </div>

        <span
          className="rounded-full border px-3 py-1 text-[10px] font-semibold"
          style={{
            color: palette.color,
            borderColor: `${palette.color}55`,
            backgroundColor: `${palette.color}12`,
          }}
        >
          {level}
        </span>
      </div>

      {isDetailed ? (
        <div className="flex flex-col items-center py-6">
          <div className="relative h-52 w-52">
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
              <circle
                cx="100"
                cy="100"
                r="82"
                fill="none"
                stroke="#1b3050"
                strokeWidth="11"
              />

              <motion.circle
                cx="100"
                cy="100"
                r="82"
                fill="none"
                stroke={palette.color}
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 82}
                initial={{ strokeDashoffset: 2 * Math.PI * 82 }}
                animate={{
                  strokeDashoffset:
                    2 * Math.PI * 82 * (1 - safeScore / 100),
                }}
                transition={{ duration: 1.4, ease: "easeOut" }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.span
                key={displayScore}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl font-semibold text-mist-100"
              >
                {displayScore}
              </motion.span>

              <span className="mt-1 text-xs tracking-wider text-mist-500">
                OUT OF 100
              </span>
            </div>
          </div>

          <p
            className="mt-4 text-sm font-semibold"
            style={{ color: palette.color }}
          >
            {level}
          </p>

          <p className="mt-2 max-w-sm text-center text-xs leading-5 text-mist-500">
            {palette.description}
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-5 pt-5">
          <div className="w-1/2">
            <svg viewBox="0 0 200 125" className="w-full overflow-visible">
              <path
                d="M 20 105 A 80 80 0 0 1 180 105"
                fill="none"
                stroke="#1b3050"
                strokeWidth="13"
                strokeLinecap="round"
              />

              <motion.path
                d="M 20 105 A 80 80 0 0 1 180 105"
                fill="none"
                stroke={palette.color}
                strokeWidth="13"
                strokeLinecap="round"
                pathLength={1}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: safeScore / 100 }}
                transition={{ duration: 1.3, ease: "easeOut" }}
              />

              <text
                x="100"
                y="83"
                textAnchor="middle"
                fill="currentColor"
                fontSize="34"
                fontWeight="600"
              >
                {displayScore}
              </text>

              <text
                x="100"
                y="101"
                textAnchor="middle"
                fill="#9fb3cf"
                fontSize="10"
              >
                / 100
              </text>
            </svg>
          </div>

          <div className="flex-1">
            <p
              className="text-lg font-semibold"
              style={{ color: palette.color }}
            >
              {level}
            </p>

            <p className="mt-2 text-xs leading-5 text-mist-500">
              {palette.description}
            </p>
          </div>
        </div>
      )}

      {disclaimer && (
        <p className="mt-4 border-t border-ink-700 pt-3 text-[10px] leading-5 text-mist-500">
          {disclaimer}
        </p>
      )}
    </div>
  );
}
