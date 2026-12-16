"use client";

export type AspectMode = "square" | "portrait" | "landscape";

export const aspectClass: Record<AspectMode, string> = {
  square: "aspect-square",
  portrait: "aspect-[3/4]",
  landscape: "aspect-video",
};

const nextMode: Record<AspectMode, AspectMode> = {
  square: "portrait",
  portrait: "landscape",
  landscape: "square",
};

const modeIcon: Record<AspectMode, { w: number; h: number }> = {
  square: { w: 12, h: 12 },
  portrait: { w: 9, h: 13 },
  landscape: { w: 14, h: 9 },
};

interface AspectToggleProps {
  aspect: AspectMode;
  onAspectChange: (next: AspectMode) => void;
}

export default function AspectToggle({ aspect, onAspectChange }: AspectToggleProps) {
  const icon = modeIcon[aspect];

  return (
    <button
      onClick={() => onAspectChange(nextMode[aspect])}
      className="self-end flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] text-muted hover:text-primary bg-tertiary hover:bg-elevated transition-colors shrink-0"
      title={`Switch to ${nextMode[aspect]}`}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
        <rect
          x={(16 - icon.w) / 2}
          y={(16 - icon.h) / 2}
          width={icon.w}
          height={icon.h}
          rx="1.5"
        />
      </svg>
      {aspect}
    </button>
  );
}
