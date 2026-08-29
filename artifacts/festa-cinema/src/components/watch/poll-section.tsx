import React from 'react';
import { BarChart3 } from 'lucide-react';

const options = [
  { label: 'One Piece', percentage: 42 },
  { label: 'Jujutsu Kaisen', percentage: 27 },
  { label: 'Arcane', percentage: 19 },
  { label: 'Avatar: A Lenda de Aang', percentage: 12 },
];

export function PollSection({ user: _user }: { user: any }) {
  return (
    <div className="p-6 bg-background/50">
      <div className="flex items-center gap-2.5 mb-6">
        <BarChart3 className="w-6 h-6 text-secondary" />
        <h3 className="text-xl font-bold tracking-wide">Enquete Beta</h3>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 md:p-8 shadow-sm max-w-3xl">
        <div className="mb-8 flex items-start justify-between gap-4">
          <h4 className="text-xl md:text-2xl font-semibold text-foreground tracking-tight leading-snug">
            Qual série ou anime deve entrar na próxima sessão Beta?
          </h4>
          <span className="shrink-0 rounded-full border border-secondary/30 bg-secondary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-secondary">
            Beta
          </span>
        </div>

        <div className="space-y-4">
          {options.map((option) => (
            <div
              key={option.label}
              className="relative w-full text-left p-4 rounded-xl border-2 border-border/60 overflow-hidden"
            >
              <div
                className="absolute left-0 top-0 bottom-0 bg-secondary/10"
                style={{ width: `${option.percentage}%` }}
              />
              <div className="relative z-10 flex items-center justify-between gap-4">
                <span className="font-semibold text-lg text-foreground">{option.label}</span>
                <span className="text-sm font-bold text-muted-foreground">{option.percentage}%</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 text-sm text-muted-foreground font-medium tracking-wide">
          Votação disponível em breve · Beta
        </div>
      </div>
    </div>
  );
}