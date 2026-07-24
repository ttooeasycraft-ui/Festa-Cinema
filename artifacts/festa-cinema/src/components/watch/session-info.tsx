import React from 'react';
import { Eye, ThumbsUp } from 'lucide-react';
import { useToggleLike } from '@workspace/api-client-react';

interface SessionInfoProps {
  title: string;
  views: number;
  likes: number;
  userLiked: boolean;
  user: any;
}

export function SessionInfo({ title, views, likes, userLiked, user }: SessionInfoProps) {
  const toggleLike = useToggleLike();

  const handleLike = () => {
    if (!user) {
      window.location.href = '/api/auth/discord';
      return;
    }
    toggleLike.mutate(undefined);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 border-b border-border bg-card shadow-sm gap-4">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">{title || "Sem sessão ativa"}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
          <div className="flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            <span>{views} visualizações</span>
          </div>
        </div>
      </div>

      <button
        onClick={handleLike}
        className={`flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-full border-2 transition-all group ${
          userLiked 
            ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20' 
            : 'bg-transparent text-foreground border-border hover:border-primary hover:text-primary'
        }`}
      >
        <ThumbsUp className={`w-5 h-5 transition-transform group-hover:scale-110 ${userLiked ? 'fill-current' : ''}`} />
        <span className="font-bold text-lg">{likes}</span>
      </button>
    </div>
  );
}
