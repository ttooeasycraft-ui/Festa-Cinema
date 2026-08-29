import React from 'react';
import { Header } from '@/components/layout/header';
import { VideoPlayer } from '@/components/watch/video-player';
import { ChatSidebar } from '@/components/watch/chat-sidebar';
import { SessionInfo } from '@/components/watch/session-info';
import { PollSection } from '@/components/watch/poll-section';

// Temporary static presentation for the Beta launch.
// The real API, authentication and Socket.io can be reconnected later.
export default function WatchParty() {
  return (
    <div className="min-h-screen bg-background flex flex-col pt-16 font-sans text-foreground">
      <Header viewerCount={1} user={null} />

      <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-64px)]">
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto cinema-scrollbar bg-background">
          <div className="border-b border-secondary/20 bg-secondary/5 px-6 py-3 text-center text-sm text-secondary">
            <span className="font-bold uppercase tracking-[0.2em]">Versão Beta</span>
            <span className="mx-2 text-secondary/50">•</span>
            Séries e animes para assistir junto — projeto em construção
          </div>

          <VideoPlayer
            videoUrl={null}
            isPlaying={false}
            currentTimestamp={0}
          />

          <SessionInfo
            title="Próxima série ou anime em breve · Beta"
            views={1}
            likes={0}
            userLiked={false}
            user={null}
          />

          <PollSection user={null} />
        </div>

        <div className="w-full lg:w-80 xl:w-96 h-[50vh] lg:h-full flex-shrink-0 border-t lg:border-t-0 border-border">
          <ChatSidebar user={null} />
        </div>
      </div>
    </div>
  );
}