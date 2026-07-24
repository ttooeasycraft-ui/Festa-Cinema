import React, { useRef, useEffect, useState } from 'react';
import { Clapperboard, Maximize, Play, Pause } from 'lucide-react';
import { useSocket } from '@/hooks/use-socket';

interface VideoPlayerProps {
  videoUrl: string | null;
  isPlaying: boolean;
  currentTimestamp: number;
}

export function VideoPlayer({ videoUrl, isPlaying, currentTimestamp }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [lastSyncTime, setLastSyncTime] = useState(currentTimestamp);
  const [iframeSrc, setIframeSrc] = useState<string | null>(null);
  const socket = useSocket();

  useEffect(() => {
    if (!videoUrl) {
      setIframeSrc(null);
      return;
    }

    let url = videoUrl
      .replace('/view', '/preview')
      .replace('open?id=', 'file/d/')
      .replace('/edit', '/preview');

    // Add time only if difference is large (or initial load)
    if (Math.abs(currentTimestamp - lastSyncTime) > 3 || !iframeSrc) {
      const timeParam = currentTimestamp > 0 ? `&t=${Math.floor(currentTimestamp)}` : '';
      const separator = url.includes('?') ? '&' : '?';
      setIframeSrc(`${url}${separator}autoplay=${isPlaying ? 1 : 0}${timeParam}`);
      setLastSyncTime(currentTimestamp);
    }
  }, [videoUrl, currentTimestamp, isPlaying]);

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  const togglePlayPause = () => {
    if (socket) {
      socket.emit('session:play_pause', {
        isPlaying: !isPlaying,
        currentTimestamp: currentTimestamp
      });
    }
  };

  if (!videoUrl) {
    return (
      <div className="w-full aspect-video bg-black flex flex-col items-center justify-center border-b border-border text-muted-foreground relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-black"></div>
        <Clapperboard className="w-16 h-16 mb-4 opacity-50 z-10" />
        <p className="text-lg font-medium z-10">Aguardando o anfitrião...</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full aspect-video bg-black group overflow-hidden">
      {iframeSrc && (
        <iframe
          src={iframeSrc}
          className="w-full h-full"
          frameBorder="0"
          allowFullScreen
          allow="autoplay; fullscreen"
        />
      )}
      
      {/* Controls Overlay - Visible on Hover */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-between">
        <button
          onClick={togglePlayPause}
          className="p-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full transition-transform hover:scale-105 shadow-xl"
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </button>

        <button
          onClick={handleFullscreen}
          className="p-2.5 bg-black/50 hover:bg-black/80 text-white rounded-md transition-all hover:scale-105 backdrop-blur-sm"
        >
          <Maximize className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
