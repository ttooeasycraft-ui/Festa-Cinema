import React from 'react';
import { Eye, ThumbsUp } from 'lucide-react';

interface SessionInfoProps {
  title: string;
  views: number;
  likes: number;
  userLiked: boolean;
  user: any;
}

export function SessionInfo({ title, views, likes }: SessionInfoProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 border-b border-border bg-card shadow-sm gap-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-primary">
            Versão Beta
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground font-medium">
          <Eye className="w-4 h-4" />
          <span>{views} visualização de demonstração</span>
        </div>
      </div>

      <button
        type="button"
        disabled
        title="Likes estarão disponíveis em breve"
        className="flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-full border-2 border-border/60 text-muted-foreground opacity-70 cursor-not-allowed"
      >
        <ThumbsUp className="w-5 h-5" />
        <span className="font-bold text-lg">{likes}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider">Beta</span>
      </button>
    </div>
  );
}