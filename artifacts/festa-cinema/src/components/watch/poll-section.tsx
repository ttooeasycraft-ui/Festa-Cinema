import React from 'react';
import { useGetActivePoll, useVotePollOption } from '@workspace/api-client-react';
import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

export function PollSection({ user }: { user: any }) {
  const { data: poll, error } = useGetActivePoll({ query: { retry: false } });
  const vote = useVotePollOption();
  const queryClient = useQueryClient();

  if (!poll || error) return null;

  const handleVote = (optionId: number) => {
    if (!user) {
      window.location.href = '/api/auth/discord';
      return;
    }
    if (poll.userVotedOptionId) return; // already voted

    vote.mutate({ optionId });
  };

  return (
    <div className="p-6 bg-background/50">
      <div className="flex items-center gap-2.5 mb-6">
        <BarChart3 className="w-6 h-6 text-secondary" />
        <h3 className="text-xl font-bold tracking-wide">Enquete</h3>
      </div>
      
      <div className="bg-card border border-border rounded-xl p-6 md:p-8 shadow-sm max-w-3xl">
        <h4 className="text-xl md:text-2xl font-semibold mb-8 text-foreground tracking-tight leading-snug">{poll.question}</h4>
        
        <div className="space-y-4">
          {poll.options.map(option => {
            const isSelected = poll.userVotedOptionId === option.id;
            const hasVoted = poll.userVotedOptionId !== null;
            
            return (
              <button
                key={option.id}
                onClick={() => handleVote(option.id)}
                disabled={hasVoted || vote.isPending}
                className={`relative w-full text-left p-4 rounded-xl border-2 transition-all overflow-hidden group ${
                  isSelected 
                    ? 'border-secondary shadow-[0_0_15px_rgba(245,166,35,0.2)]' 
                    : hasVoted 
                      ? 'border-border/50 opacity-80 cursor-default' 
                      : 'border-border hover:border-secondary cursor-pointer'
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
          {poll.totalVotes} {poll.totalVotes === 1 ? 'voto' : 'votos'} no total
        </div>
      </div>
    </div>
  );
}
