import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '@/hooks/use-socket';
import { useGetChatMessages } from '@workspace/api-client-react';
import { Send, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function ChatSidebar({ user }: { user: any }) {
  const socket = useSocket();
  const { data: initialMessages } = useGetChatMessages();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialMessages) {
      const sorted = [...initialMessages].sort((a, b) => a.id - b.id);
      setMessages(sorted);
    }
  }, [initialMessages]);

  useEffect(() => {
    if (!socket) return;

    const onMessage = (msg: any) => {
      setMessages(prev => [...prev, msg]);
    };
    
    const onError = () => {
      setError("Links não são permitidos no chat");
      setTimeout(() => setError(null), 3000);
    };

    socket.on('chat:message', onMessage);
    socket.on('chat:error', onError);

    return () => {
      socket.off('chat:message', onMessage);
      socket.off('chat:error', onError);
    };
  }, [socket]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket || !user) return;
    
    socket.emit('chat:send', { content: input });
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-sidebar border-l border-border relative">
      <div className="p-4 border-b border-border bg-sidebar/95 backdrop-blur z-10 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold tracking-wide text-foreground">Top Chat</h2>
          <span className="rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-secondary">Beta</span>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-5 cinema-scrollbar pb-24"
      >
        <AnimatePresence initial={false}>
          {messages.map(msg => {
            const avatarUrl = msg.avatar 
              ? `https://cdn.discordapp.com/avatars/${msg.discordId}/${msg.avatar}.png?size=64`
              : null;
            
            return (
              <motion.div 
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt={msg.username} className="w-8 h-8 rounded-full shadow-sm" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0 shadow-sm">
                    {msg.username.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col text-[13px] leading-relaxed">
                  <span className="font-bold text-primary/90 mb-0.5">{msg.username}</span>
                  <span className="text-foreground/90 break-words">{msg.content}</span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-sidebar via-sidebar to-transparent pt-8">
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-3 flex items-center gap-2 text-xs text-destructive bg-destructive/10 px-3 py-2 rounded-md border border-destructive/20 shadow-sm"
          >
            <AlertCircle className="w-4 h-4" />
            {error}
          </motion.div>
        )}
        
        {user ? (
          <form onSubmit={handleSend} className="relative flex items-center group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Chat publicamente..."
              className="w-full bg-input border border-border rounded-full pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-foreground shadow-sm"
            />
            <button 
              type="submit"
              disabled={!input.trim()}
              className="absolute right-1.5 p-2 bg-primary text-primary-foreground rounded-full disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground transition-all group-focus-within:bg-primary shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <div className="w-full bg-input/50 border border-border rounded-full px-4 py-3 text-sm text-center text-muted-foreground italic">
            Chat disponível em breve · Beta
          </div>
        )}
      </div>
    </div>
  );
}
