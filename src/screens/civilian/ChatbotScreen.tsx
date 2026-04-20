import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, Bot, User, Loader2, Mic, Volume2, Globe } from 'lucide-react';
import { geminiService } from '../../services/geminiService';
import { cn } from '../../lib/utils';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function ChatbotScreen() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Namaste! I am Sahara, your AI assistant. How can I help you stay safe today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const history = messages.slice(-10).map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      
      const response = await geminiService.chat(history as any, userMsg);
      if (response) {
        setMessages(prev => [...prev, { role: 'model', content: response }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', content: "I'm sorry, I'm having trouble connecting right now. Please check your internet or try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const quickReplies = [
    "Find nearest shelter",
    "What to do in a flood?",
    "First aid for burns",
    "How to purify water",
    "Signal for help"
  ];

  return (
    <div className="flex flex-col h-screen bg-sahara-bg">
      {/* Header */}
      <header className="bg-white px-6 py-4 flex items-center gap-4 card-shadow shrink-0 z-10 transition-all">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-textSecondary active:scale-90 transition-transform">
          <ArrowLeft size={24} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-lg">Sahara AI</h1>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          </div>
          <p className="text-xs text-textSecondary">Active & Support</p>
        </div>
        <div className="flex gap-2">
          <button className="p-2 text-textSecondary"><Globe size={20} /></button>
          <button className="p-2 text-textSecondary"><Volume2 size={20} /></button>
        </div>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-4 space-y-6 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex gap-3",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                msg.role === 'user' ? "bg-primary text-white" : "bg-white card-shadow text-primary"
              )}>
                {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>
              <div className={cn(
                "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed card-shadow whitespace-pre-wrap",
                msg.role === 'user' 
                  ? "bg-primary text-white rounded-tr-none" 
                  : "bg-white text-textPrimary rounded-tl-none border border-divider/50"
              )}>
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-white card-shadow flex items-center justify-center text-primary">
              <Bot size={18} />
            </div>
            <div className="bg-white card-shadow rounded-2xl rounded-tl-none px-4 py-3 border border-divider/50">
              <Loader2 className="animate-spin text-primary" size={20} />
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-divider p-4 pb-8 space-y-4 shrink-0 transition-all">
        {/* Quick Replies */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {quickReplies.map((reply, i) => (
            <button
              key={i}
              onClick={() => setInput(reply)}
              className="whitespace-nowrap px-4 py-2 bg-slate-100 rounded-full text-xs font-semibold text-textSecondary hover:bg-primary/5 hover:text-primary transition-colors"
            >
              {reply}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button className="p-3 bg-slate-100 rounded-full text-textSecondary hover:text-primary transition-colors">
            <Mic size={22} />
          </button>
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Ask about safety, routes, or help..."
              className="w-full h-12 pl-5 pr-12 bg-slate-50 border border-divider rounded-full focus:bg-white focus:border-primary outline-none transition-all text-sm"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="absolute right-1.5 top-1.5 w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center disabled:opacity-50 active:scale-90 transition-transform"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
