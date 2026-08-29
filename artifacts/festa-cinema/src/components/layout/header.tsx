import React from 'react';
import { useAuthLogout } from '@workspace/api-client-react';
import { Clapperboard, Eye, LogOut, Sparkles } from 'lucide-react';

interface HeaderProps {
  viewerCount: number;
  user: any;
}

export function Header({ viewerCount, user }: HeaderProps) {
  const logout = useAuthLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        window.location.reload();
      }
    });
  };

  const avatarUrl = user?.avatar
    ? `https://cdn.discordapp.com/avatars/${user.discordId}/${user.avatar}.png?size=64`
    : null;

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-card/80 backdrop-blur-md border-b border-border z-50 flex items-center justify-between px-6 shadow-sm">
      {/* Left: Brand */}
      <div className="flex items-center gap-3">
        <Clapperboard className="w-6 h-6 text-primary" />
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg tracking-wide hidden sm:inline-block">
            Festa de Séries & Animes
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-secondary/40 bg-secondary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-secondary">
            <Sparkles className="h-3 w-3" />
            Beta
          </span>
        </div>
      </div>

      {/* Center: Viewer Count */}
      <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 bg-background rounded-full border border-border">
        <Eye className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">
          {viewerCount}
        </span>
        {viewerCount > 0 && (
          <span className="relative flex h-2 w-2 ml-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
        )}
      </div>

      {/* Right: User or Login */}
      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={user.username}
                  className="w-8 h-8 rounded-full border border-border"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-foreground">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-sm font-medium hidden sm:inline-block text-foreground">
                {user.username}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Sair"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled
            title="Login com Discord estará disponível em breve"
            className="cursor-not-allowed text-sm font-medium bg-[#5865F2]/50 text-white/80 px-4 py-2 rounded-full transition-colors flex items-center gap-2"
          >
            Entrar com Discord
            <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px] uppercase tracking-wider">Beta</span>
          </button>
        )}
      </div>
    </header>
  );
}
