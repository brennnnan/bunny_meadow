"use client";

import { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from "react";

export interface SharedScreenHandle {
  toggleFullscreen: () => void;
}

interface SharedScreenProps {
  stream: MediaStream | null;
  sharerName: string | null;
  isLocalSharing: boolean;
  volume?: number;
  onVolumeChange?: (v: number) => void;
}

const SharedScreen = forwardRef<SharedScreenHandle, SharedScreenProps>(
  function SharedScreen({ stream, sharerName, isLocalSharing, volume = 1, onVolumeChange }, ref) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [prevVolume, setPrevVolume] = useState(1);

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream ?? null;
    }, [stream]);

    // Sync volume prop to <video> element
    useEffect(() => {
      const video = videoRef.current;
      if (!video || isLocalSharing) return;
      video.volume = volume;
    }, [volume, isLocalSharing]);

    useEffect(() => {
      function onFullscreenChange() {
        setIsFullscreen(!!document.fullscreenElement);
      }
      document.addEventListener("fullscreenchange", onFullscreenChange);
      return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
    }, []);

    const toggleFullscreen = useCallback(() => {
      const el = containerRef.current;
      if (!el) return;
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        el.requestFullscreen();
      }
    }, []);

    // Expose toggleFullscreen to parent
    useImperativeHandle(ref, () => ({ toggleFullscreen }), [toggleFullscreen]);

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

    // --- No one sharing ---
    if (!stream || !sharerName) {
      return (
        <div
          ref={containerRef}
          className="w-full h-full flex flex-col items-center justify-center gap-3"
          style={{ backgroundColor: "#000" }}
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-muted"
            style={{ opacity: 0.3 }}
          >
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
          <p className="text-sm text-muted">
            Share your screen to start watching together
          </p>
        </div>
      );
    }

    // --- Showing shared content ---
    return (
      <div
        ref={containerRef}
        className="group relative w-full h-full"
        style={{ backgroundColor: "#000" }}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocalSharing}
          className="w-full h-full"
          style={{ objectFit: "contain" }}
        />

        {/* Sharing indicator */}
        <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-1 rounded text-xs" style={{ backgroundColor: "rgba(0,0,0,0.6)", color: "var(--text-secondary)" }}>
          <span className="inline-block w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: "var(--danger)" }} />
          {isLocalSharing ? "You are sharing" : `${sharerName} is sharing`}
        </div>

        {/* Volume slider (remote screen shares only) */}
        {!isLocalSharing && onVolumeChange && (
          <div className="absolute bottom-2 left-2 flex items-center gap-1.5 px-2 py-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
            <button
              onClick={handleMuteToggle}
              className="shrink-0 text-white/80 hover:text-white"
              title={isMuted ? "Unmute" : "Mute"}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
              className="w-20 h-1 accent-white cursor-pointer"
            />
          </div>
        )}

        {/* Fullscreen toggle */}
        <button
          onClick={toggleFullscreen}
          className="absolute top-2 right-2 rounded p-1.5 cursor-pointer transition-opacity opacity-0 group-hover:opacity-70 hover:!opacity-100 focus:opacity-100"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", color: "var(--text-primary)" }}
          title={isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {isFullscreen ? (
              <>
                <polyline points="4 14 10 14 10 20" />
                <polyline points="20 10 14 10 14 4" />
                <line x1="14" y1="10" x2="21" y2="3" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </>
            ) : (
              <>
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </>
            )}
          </svg>
        </button>
      </div>
    );
  }
);

export default SharedScreen;
