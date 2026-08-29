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
    if (!user || toggleLike.isPending) return;
    toggleLike.mutate(undefined);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 border-b border-border bg-card shadow-sm gap-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">{title || "Próxima série ou anime em breve"}</h1>
          <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-primary">Versão Beta</span>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
          <div className="flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            <span>{views} visualizações</span>
          </div>
        </div>
      </div>

      <button
        onClick={handleLike}
        disabled={!user || toggleLike.isPending}
        title={!user ? 'Likes estarão disponíveis em breve na versão Beta' : 'Curtir sessão'}
        className={`flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-full border-2 transition-all group ${
          userLiked 
            ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20' 
            : user
              ? 'bg-transparent text-foreground border-border hover:border-primary hover:text-primary'
              : 'cursor-not-allowed bg-transparent text-muted-foreground border-border/60 opacity-70'
        }`}
      >
        <ThumbsUp className={`w-5 h-5 transition-transform group-hover:scale-110 ${userLiked ? 'fill-current' : ''}`} />
        <span className="font-bold text-lg">{likes}</span>
        {!user && <span className="text-[10px] font-bold uppercase tracking-wider">Beta</span>}
      </button>
    </div>
  );
}
