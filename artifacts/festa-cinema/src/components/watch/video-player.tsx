import React, { useRef, useEffect, useState } from 'react';
import { Clapperboard, Maximize, Play, Pause } from 'lucide-react';
import { useSocket } from '@/hooks/use-socket';

interface VideoPlayerProps {
  videoUrl: string | null;
  isPlaying: boolean;
  currentTimestamp: number;
}

function isGoogleDriveUrl(url: string) {
  return url.includes('drive.google.com') || url.includes('docs.google.com');
}

export function VideoPlayer({ videoUrl, isPlaying, currentTimestamp }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [lastSyncTime, setLastSyncTime] = useState(currentTimestamp);
  const [iframeSrc, setIframeSrc] = useState<string | null>(null);
  const socket = useSocket();

  // Google Drive iframe sync
  useEffect(() => {
    if (!videoUrl || !isGoogleDriveUrl(videoUrl)) {
      setIframeSrc(null);
      return;
    }

    let url = videoUrl
      .replace('/view', '/preview')
      .replace('open?id=', 'file/d/')
      .replace('/edit', '/preview');

    if (Math.abs(currentTimestamp - lastSyncTime) > 3 || !iframeSrc) {
      const timeParam = currentTimestamp > 0 ? `&t=${Math.floor(currentTimestamp)}` : '';
      const separator = url.includes('?') ? '&' : '?';
      setIframeSrc(`${url}${separator}autoplay=${isPlaying ? 1 : 0}${timeParam}`);
      setLastSyncTime(currentTimestamp);
    }
  }, [videoUrl, currentTimestamp, isPlaying]);

  // Native video sync
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoUrl || isGoogleDriveUrl(videoUrl)) return;

    if (Math.abs(vid.currentTime - currentTimestamp) > 2) {
      vid.currentTime = currentTimestamp;
    }

    if (isPlaying && vid.paused) {
      vid.play().catch(() => {});
    } else if (!isPlaying && !vid.paused) {
      vid.pause();
    }
  }, [isPlaying, currentTimestamp, videoUrl]);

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
        currentTimestamp: videoRef.current?.currentTime ?? currentTimestamp,
      });
    }
  };

  if (!videoUrl) {
    return (
      <div className="w-full aspect-video bg-black flex flex-col items-center justify-center border-b border-border text-muted-foreground relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-black" />
        <Clapperboard className="w-16 h-16 mb-4 opacity-50 z-10" />
        <div className="relative z-10 mb-3 rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
          Player Beta
        </div>
        <p className="text-lg font-medium z-10">Próxima série ou anime em breve</p>
        <p className="relative z-10 mt-2 text-sm text-muted-foreground">O catálogo está sendo preparado</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full aspect-video bg-black group overflow-hidden">

      {/* Google Drive iframe */}
      {isGoogleDriveUrl(videoUrl) && iframeSrc && (
        <iframe
          src={iframeSrc}
          className="w-full h-full"
          frameBorder="0"
          allowFullScreen
          allow="autoplay; fullscreen"
        />
      )}

      {/* Native HTML5 video */}
      {!isGoogleDriveUrl(videoUrl) && (
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-full h-full object-contain"
          preload="auto"
          playsInline
          controls
          onLoadedMetadata={(e) => {
            const vid = e.currentTarget;
            vid.currentTime = currentTimestamp > 0 ? currentTimestamp : 0.1;
          }}
          onError={(e) => {
            console.error('Erro ao carregar vídeo:', (e.currentTarget as HTMLVideoElement).error);
          }}
        />
      )}

      {/* Controls Overlay */}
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
