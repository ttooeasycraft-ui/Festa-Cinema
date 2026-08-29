import React from 'react';
import { useGetActivePoll, useVotePollOption } from '@workspace/api-client-react';
import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

export function PollSection({ user }: { user: any }) {
  const { data: poll, error } = useGetActivePoll();
  const vote = useVotePollOption();
  const queryClient = useQueryClient();

  if (!poll || error) return null;

  const handleVote = (optionId: number) => {
    if (!user || poll.userVotedOptionId) return; // login/voting arrive in a future Beta

    vote.mutate({ optionId });
  };

  return (
    <div className="p-6 bg-background/50">
      <div className="flex items-center gap-2.5 mb-6">
        <BarChart3 className="w-6 h-6 text-secondary" />
        <h3 className="text-xl font-bold tracking-wide">Enquete Beta</h3>
      </div>
      
      <div className="bg-card border border-border rounded-xl p-6 md:p-8 shadow-sm max-w-3xl">
          <div className="mb-8 flex items-start justify-between gap-4">
            <h4 className="text-xl md:text-2xl font-semibold text-foreground tracking-tight leading-snug">{poll.question}</h4>
            <span className="shrink-0 rounded-full border border-secondary/30 bg-secondary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-secondary">Beta</span>
          </div>
        
        <div className="space-y-4">
          {poll.options.map(option => {
            const isSelected = poll.userVotedOptionId === option.id;
            const hasVoted = poll.userVotedOptionId !== null;
            
            return (
              <button
                key={option.id}
                onClick={() => handleVote(option.id)}
                disabled={!user || hasVoted || vote.isPending}
                className={`relative w-full text-left p-4 rounded-xl border-2 transition-all overflow-hidden group ${
                  isSelected 
                    ? 'border-secondary shadow-[0_0_15px_rgba(245,166,35,0.2)]' 
                    : hasVoted 
                      ? 'border-border/50 opacity-80 cursor-default' 
                       : user
                         ? 'border-border hover:border-secondary cursor-pointer'
                         : 'border-border/50 opacity-70 cursor-not-allowed'
                }`}
              >
                {/* Background Progress Bar */}
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${option.percentage}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`absolute left-0 top-0 bottom-0 z-0 ${
                    isSelected ? 'bg-secondary/20' : 'bg-muted'
                  }`}
                />
                
                <div className="relative z-10 flex items-center justify-between">
                  <span className={`font-semibold text-lg ${isSelected ? 'text-secondary' : 'text-foreground'}`}>
                    {option.text}
                  </span>
                  
                  {hasVoted && (
                    <span className="text-sm font-bold text-foreground bg-background/50 px-2 py-1 rounded-md backdrop-blur-sm">
                      {Math.round(option.percentage)}%
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        
        <div className="mt-6 text-sm text-muted-foreground font-medium tracking-wide">
          {user
            ? `${poll.totalVotes} ${poll.totalVotes === 1 ? 'voto' : 'votos'} no total`
            : 'Votação disponível em breve · Beta'}
        </div>
      </div>
    </div>
  );
}
