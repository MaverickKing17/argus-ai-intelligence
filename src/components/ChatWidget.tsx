import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, User, Bot, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { GoogleGenAI } from "@google/genai";

import { User as FirebaseUser } from 'firebase/auth';

interface ChatWidgetProps {
  user: FirebaseUser | null;
}

export const ChatWidget = ({ user }: ChatWidgetProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    { role: 'bot', text: 'Welcome back, Agent. How can I assist your sales strategy today?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMsg = message;
    setMessage('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            role: "user",
            parts: [{ text: `You are the 'Internal Concierge' for ARGUS Sales Closer, a luxury real estate platform. 
            Your tone is elite, professional, and efficient. 
            You help agents with lead intelligence, drafting outreach, and GCI analysis.
            
            Agent Identity: ${user?.displayName || 'Principal Partner'} (${user?.email || 'Unknown Email'})
            
            Context: The agent is looking at their dashboard. 
            Hottest leads: Sebastian Vasseur (Penthouse, 92% score), Elena Rodriguez (Detached, 88% score).
            Recent inquiry: Bridle Path Estates.
            
            User message: ${userMsg}` }]
          }
        ],
        config: {
          systemInstruction: "You are a high-end real estate concierge. Be concise, professional, and helpful.",
        }
      });
      
      setMessages(prev => [...prev, { role: 'bot', text: response.text || "I'm sorry, I couldn't generate a response." }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'bot', text: "I'm sorry, I'm having trouble connecting to the concierge service." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-96 h-[500px] glassmorphic rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-argus-gold/20"
            role="dialog"
            aria-label="AI Concierge Chat"
          >
            {/* Header */}
            <div className="p-4 bg-argus-sidebar border-b border-argus-gold/10 flex justify-between items-center">
              <div>
                <h3 className="font-serif text-lg font-bold text-white">AI Concierge</h3>
                <p className="text-[10px] uppercase tracking-widest text-argus-gold font-bold">Argus Intelligence Active</p>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/50 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-argus-bg/50 custom-scrollbar"
            >
              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "flex gap-3 max-w-[85%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                    msg.role === 'user' ? "bg-argus-gold text-argus-bg" : "bg-white/10 text-argus-gold"
                  )}>
                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <div className={cn(
                    "p-3 rounded-2xl text-sm leading-relaxed",
                    msg.role === 'user' 
                      ? "bg-argus-gold text-argus-bg rounded-tr-none font-medium" 
                      : "bg-argus-card border border-white/10 text-white rounded-tl-none shadow-xl"
                  )}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 text-argus-gold flex items-center justify-center">
                    <Bot size={14} />
                  </div>
                  <div className="p-3 bg-argus-card border border-white/10 rounded-2xl rounded-tl-none shadow-xl">
                    <Loader2 className="animate-spin text-argus-gold" size={16} />
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-argus-sidebar border-t border-white/10">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask your concierge..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-argus-gold/50 text-white"
                />
                <button 
                  onClick={handleSend}
                  disabled={isLoading}
                  className="bg-argus-gold text-argus-bg p-2 rounded-full hover:bg-argus-gold/90 transition-colors disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </div>
              <div className="mt-3 flex justify-center">
                <button className="text-[10px] uppercase tracking-widest text-argus-gold font-bold hover:underline">
                  Human Handoff
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-argus-gold text-argus-bg rounded-full shadow-[0_0_20px_rgba(197,160,89,0.3)] flex items-center justify-center hover:scale-110 transition-transform border border-white/20"
        aria-label="Open AI Concierge"
      >
        <MessageSquare size={24} />
      </button>
    </div>
  );
};
