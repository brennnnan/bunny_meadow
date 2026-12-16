"use client";

import { useState } from "react";

interface VolumeSliderProps {
  volume: number;
  onVolumeChange: (v: number) => void;
  iconSize?: number;
  sliderWidth?: string;
  className?: string;
}

export default function VolumeSlider({
  volume,
  onVolumeChange,
  iconSize = 14,
  sliderWidth = "w-16",
  className,
}: VolumeSliderProps) {
  const [prevVolume, setPrevVolume] = useState(1);
  const isMuted = volume === 0;

  function handleMuteToggle() {
    if (isMuted) {
      onVolumeChange(prevVolume > 0 ? prevVolume : 1);
    } else {
      setPrevVolume(volume);
      onVolumeChange(0);
    }
  }

  return (
    <>
      <button
        onClick={handleMuteToggle}
        className="shrink-0 text-white/80 hover:text-white"
        title={isMuted ? "Unmute" : "Mute"}
      >
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          {isMuted ? (
            <line x1="23" y1="9" x2="17" y2="15" />
          ) : (
            <>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              {volume > 0.5 && <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />}
            </>
          )}
        </svg>
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
        className={`${sliderWidth} h-1 accent-white cursor-pointer`}
      />
    </>
  );
}
