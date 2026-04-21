import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, Bot, User, Loader2, Mic, Volume2, Globe, Sparkles, MessageSquare, AlertCircle } from 'lucide-react';
import { geminiService } from '../../services/geminiService';
import { cn } from '../../lib/utils';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function ChatbotScreen() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Namaste! I am Sahara, your AI safety companion. I can help you find shelters, explain first-aid, or translate emergency instructions. How can I assist you right now?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input.trim();
    if (!textToSend || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: textToSend }]);
    setLoading(true);
    setIsTyping(true);

    try {
      const history = messages.slice(-10).map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      
      const response = await geminiService.chat(history as any, textToSend);
      if (response) {
        setMessages(prev => [...prev, { role: 'model', content: response }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', content: "I'm experiencing high traffic. Please try again or use the SOS button if this is an immediate life-threatening emergency." }]);
    } finally {
      setLoading(false);
      setIsTyping(false);
    }
  };

  const quickReplies = [
    "📍 Find nearest shelter",
    "💧 How to purify water?",
    "🔥 First aid for burns",
    "🆘 Help signal basics",
    "📻 Latest news updates"
  ];

  return (
    <div className="flex flex-col h-screen bg-sahara-bg overflow-hidden">
      {/* Header */}
      <header className="bg-white px-6 py-4 flex items-center justify-between card-shadow shrink-0 z-20">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-textSecondary active:scale-90 transition-transform">
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary relative">
                  <Bot size={24} />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h1 className="font-bold text-base leading-none">Sahara AI</h1>
                <p className="text-[10px] text-success font-bold uppercase tracking-widest mt-1">Ready to assist</p>
              </div>
          </div>
        </div>
        <div className="flex gap-1">
          <button className="p-2.5 text-textSecondary hover:bg-slate-50 rounded-xl transition-colors"><Globe size={18} /></button>
          <button className="p-2.5 text-textSecondary hover:bg-slate-50 rounded-xl transition-colors"><Volume2 size={18} /></button>
        </div>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-6 space-y-6 flex flex-col no-scrollbar"
      >
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={cn(
              "flex gap-3 items-end",
              msg.role === 'user' ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div className={cn(
              "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mb-1",
              msg.role === 'user' ? "bg-primary text-white" : "bg-white card-shadow text-primary"
            )}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>
            <div className={cn(
              "max-w-[85%] rounded-[1.25rem] px-5 py-3.5 text-sm leading-relaxed card-shadow shadow-sm",
              msg.role === 'user' 
                ? "bg-primary text-white rounded-br-none font-medium" 
                : "bg-white text-textPrimary rounded-bl-none border border-divider/40"
            )}>
              {msg.content}
            </div>
          </motion.div>
        ))}
        
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="flex gap-3 items-end"
          >
            <div className="w-7 h-7 rounded-lg bg-white card-shadow flex items-center justify-center text-primary mb-1">
              <Bot size={14} />
            </div>
            <div className="bg-white card-shadow rounded-[1.25rem] rounded-bl-none px-5 py-3.5 border border-divider/40 flex gap-1 items-center">
              <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce"></span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-divider p-5 pb-8 space-y-5 shrink-0 z-20">
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
          {quickReplies.map((reply, i) => (
            <button
              key={i}
              onClick={() => handleSend(reply)}
              className="whitespace-nowrap px-4 py-2 bg-slate-50 border border-divider/50 rounded-xl text-xs font-bold text-textSecondary hover:border-primary/30 hover:bg-primary/5 hover:text-primary transition-all active:scale-95"
            >
              {reply}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button className="p-3.5 bg-slate-100 rounded-2xl text-textSecondary hover:text-primary active:scale-90 transition-all">
            <Mic size={22} />
          </button>
          <div className="flex-1 relative group">
            <input
              type="text"
              placeholder="Type your emergency question..."
              className="w-full h-14 pl-6 pr-14 bg-slate-50 border-2 border-transparent rounded-[1.5rem] focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-medium"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="absolute right-2 top-2 w-10 h-10 bg-primary text-white rounded-2xl flex items-center justify-center disabled:opacity-40 disabled:grayscale transition-all hover:bg-primary/90 active:scale-90 shadow-lg shadow-primary/20"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4 text-center">
            <span className="flex items-center gap-1"><Sparkles size={10} /> AI Enhanced</span>
            <span className="flex items-center gap-1"><MessageSquare size={10} /> 24/7 Support</span>
            <span className="flex items-center gap-1"><AlertCircle size={10} /> Reliable Data</span>
        </div>
      </div>
      
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
