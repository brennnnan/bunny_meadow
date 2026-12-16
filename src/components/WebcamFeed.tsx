"use client";

import { useEffect, useRef } from "react";
import VolumeSlider from "./VolumeSlider";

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
          <VolumeSlider
            volume={volume}
            onVolumeChange={onVolumeChange}
            iconSize={14}
            sliderWidth="w-16"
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
