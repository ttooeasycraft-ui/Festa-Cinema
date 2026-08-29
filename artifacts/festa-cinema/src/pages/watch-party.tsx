import React, { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useGetMe, useGetWatchSession, getGetWatchSessionQueryKey, getGetActivePollQueryKey } from '@workspace/api-client-react';
import { Header } from '@/components/layout/header';
import { VideoPlayer } from '@/components/watch/video-player';
import { ChatSidebar } from '@/components/watch/chat-sidebar';
import { SessionInfo } from '@/components/watch/session-info';
import { PollSection } from '@/components/watch/poll-section';
import { useSocket } from '@/hooks/use-socket';

export default function WatchParty() {
  const { data: user } = useGetMe();
  const { data: initialSession } = useGetWatchSession();
  const socket = useSocket();
  const queryClient = useQueryClient();

  const [sessionState, setSessionState] = useState({
    videoUrl: null as string | null,
    title: '',
    currentTimestamp: 0,
    isPlaying: false,
    likes: 0,
    views: 0,
    userLiked: false,
  });

  const [viewerCount, setViewerCount] = useState(0);

  // Initialize from API
  useEffect(() => {
    if (initialSession) {
      setSessionState(prev => ({
        ...prev,
        ...initialSession
      }));
      setViewerCount(initialSession.views);
    }
  }, [initialSession]);

  // Socket sync
  useEffect(() => {
    if (!socket) return;

    const onSync = (data: any) => {
      setSessionState(prev => ({ ...prev, ...data }));
    };

    const onViewers = ({ count }: { count: number }) => {
      setViewerCount(count);
    };

    const onLike = ({ likes }: { likes: number }) => {
      setSessionState(prev => ({ ...prev, likes }));
      queryClient.setQueryData(getGetWatchSessionQueryKey(), (old: any) => 
        old ? { ...old, likes } : old
      );
    };

    const onPollUpdate = (pollWithResults: any) => {
      queryClient.setQueryData(getGetActivePollQueryKey(), pollWithResults);
    };

    socket.on('session:sync', onSync);
    socket.on('viewers:count', onViewers);
    socket.on('session:like', onLike);
    socket.on('poll:update', onPollUpdate);

    return () => {
      socket.off('session:sync', onSync);
      socket.off('viewers:count', onViewers);
      socket.off('session:like', onLike);
      socket.off('poll:update', onPollUpdate);
    };
  }, [socket, queryClient]);

  // Handle local optimistic update for likes if user clicks
  useEffect(() => {
    if (initialSession && initialSession.userLiked !== sessionState.userLiked) {
      setSessionState(prev => ({ ...prev, userLiked: initialSession.userLiked }));
    }
  }, [initialSession?.userLiked]);

  return (
    <div className="min-h-screen bg-background flex flex-col pt-16 font-sans text-foreground">
      <Header viewerCount={viewerCount} user={user} />
      
      <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-64px)]">
        {/* Main Content Area (Video + Details) */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto cinema-scrollbar bg-background">
          <div className="border-b border-secondary/20 bg-secondary/5 px-6 py-3 text-center text-sm text-secondary">
            <span className="font-bold uppercase tracking-[0.2em]">Versão Beta</span>
            <span className="mx-2 text-secondary/50">•</span>
            Séries e animes para assistir junto — projeto em construção
          </div>
          <VideoPlayer 
            videoUrl={sessionState.videoUrl} 
            isPlaying={sessionState.isPlaying}
            currentTimestamp={sessionState.currentTimestamp}
          />
          
          <SessionInfo 
            title={sessionState.title}
            views={viewerCount}
            likes={sessionState.likes}
            userLiked={sessionState.userLiked}
            user={user}
          />

          <PollSection user={user} />
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 xl:w-96 h-[50vh] lg:h-full flex-shrink-0 border-t lg:border-t-0 border-border">
          <ChatSidebar user={user} />
        </div>
      </div>
    </div>
  );
}
