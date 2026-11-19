"use client";

import { useEffect, useRef, useState } from "react";

interface WebcamFeedProps {
  stream: MediaStream | null;
  displayName: string;
  isLocal?: boolean;
  isVideoEnabled?: boolean;
  volume?: number;
  onVolumeChange?: (v: number) => void;
}

export default function WebcamFeed({
  stream,
  displayName,
  isLocal = false,
  isVideoEnabled = true,
  volume = 1,
  onVolumeChange,
}: WebcamFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [prevVolume, setPrevVolume] = useState(1);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream ?? null;
  }, [stream]);

  // Sync volume prop to <video> element
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isLocal) return;
    video.volume = volume;
  }, [volume, isLocal]);

  const isMuted = volume === 0;

  function handleMuteToggle() {
    if (!onVolumeChange) return;
    if (isMuted) {
      onVolumeChange(prevVolume > 0 ? prevVolume : 1);
    } else {
      setPrevVolume(volume);
      onVolumeChange(0);
    }
  }

  return (
    <div className="group/vol relative w-full h-full overflow-hidden rounded-lg bg-primary">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        className="w-full h-full object-cover"
        style={isLocal ? { transform: "scaleX(-1)" } : undefined}
      />

      {/* Volume slider (remote feeds only) */}
      {!isLocal && onVolumeChange && (
        <div className="absolute bottom-6 left-1.5 flex items-center gap-1 px-1.5 py-1 rounded opacity-0 group-hover/vol:opacity-100 transition-opacity z-10" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <button
            onClick={handleMuteToggle}
            className="shrink-0 text-white/80 hover:text-white"
            title={isMuted ? "Unmute" : "Mute"}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
            className="w-16 h-1 accent-white cursor-pointer"
          />
        </div>
      )}

      {/* Name badge */}
      <div className="absolute bottom-0 inset-x-0 px-2.5 py-1.5 text-xs truncate bg-gradient-to-t from-black/70 to-transparent text-primary">
        {displayName}
        {isLocal && <span className="text-muted"> (you)</span>}
      </div>

      {/* Camera off state */}
      {!isVideoEnabled && (
        <div className="absolute inset-0 flex items-center justify-center bg-tertiary">
          <div className="text-center">
            <div className="w-10 h-10 rounded-full bg-elevated flex items-center justify-center mx-auto mb-1.5 text-lg font-semibold text-secondary">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="text-[11px] text-muted">Camera off</div>
          </div>
        </div>
      )}
    </div>
  );
}
