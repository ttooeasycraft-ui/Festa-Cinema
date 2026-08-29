import React from 'react';
import { MessageCircle } from 'lucide-react';

const demoMessages = [
  { name: 'Festa Beta', text: 'O chat ao vivo entra na próxima versão.' },
  { name: 'Festa Beta', text: 'Enquanto isso, escolha a próxima série ou anime!' },
];

export function ChatSidebar({ user: _user }: { user: any }) {
  return (
    <div className="flex flex-col h-full bg-sidebar border-l border-border relative">
      <div className="p-4 border-b border-border bg-sidebar/95 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold tracking-wide text-foreground">Top Chat</h2>
          <span className="rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-secondary">
            Beta
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 cinema-scrollbar pb-24">
        {demoMessages.map((message, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-xs font-bold text-primary shrink-0">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="flex flex-col text-[13px] leading-relaxed">
              <span className="font-bold text-primary/90 mb-0.5">{message.name}</span>
              <span className="text-foreground/90">{message.text}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-sidebar via-sidebar to-transparent pt-8">
        <div className="w-full bg-input/50 border border-border rounded-full px-4 py-3 text-sm text-center text-muted-foreground">
          Chat e login Discord em breve · Beta
        </div>
      </div>
    </div>
  );
}