import React, { useState } from 'react';
import { useAuthLogout } from '@workspace/api-client-react';
import { Clapperboard, Eye, LogOut } from 'lucide-react';

interface HeaderProps {
  viewerCount: number;
  user: any;
}

export function Header({ viewerCount, user }: HeaderProps) {
  const logout = useAuthLogout();

  const handleLogin = () => {
    window.location.href = '/api/auth/discord';
  };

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
        <span className="font-bold text-lg tracking-wide hidden sm:inline-block">
          Festa de Cinema
        </span>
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
            onClick={handleLogin}
            className="text-sm font-medium bg-[#5865F2] hover:bg-[#4752C4] text-white px-4 py-2 rounded-full transition-colors flex items-center gap-2"
          >
            Entrar com Discord
          </button>
        )}
      </div>
    </header>
  );
}
