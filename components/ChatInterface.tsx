import React, { useRef, useEffect } from 'react';
import { Send, User, Bot, Server, ShieldCheck, Activity, Calendar, CreditCard } from 'lucide-react';
import { ChatMessage, AgentType } from '../types';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  input: string;
  setInput: (val: string) => void;
  onSend: () => void;
  loading: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, input, setInput, onSend, loading }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const getAgentIcon = (senderName: string) => {
      const lower = senderName.toLowerCase();
      if (lower.includes('coordinator')) return <Server className="w-5 h-5 text-indigo-400" />;
      if (lower.includes('patient')) return <User className="w-5 h-5 text-green-400" />;
      if (lower.includes('scheduler') || lower.includes('appointment')) return <Calendar className="w-5 h-5 text-orange-400" />;
      if (lower.includes('medical') || lower.includes('records')) return <Activity className="w-5 h-5 text-red-400" />;
      if (lower.includes('billing') || lower.includes('insurance')) return <CreditCard className="w-5 h-5 text-yellow-400" />;
      return <Bot className="w-5 h-5 text-cyan-400" />;
  };

  return (
    <div className="flex flex-col h-full bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-slate-900 p-4 border-b border-slate-700 flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
        <h2 className="text-lg font-bold text-slate-100">Hospital System Interface</h2>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 opacity-50">
            <Server className="w-16 h-16 mb-4" />
            <p className="text-center">System Ready.<br/>Coordinator waiting for input.</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-4 flex gap-3 ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-slate-700 text-slate-200 rounded-bl-none border border-slate-600'
              }`}
            >
              <div className="mt-1 flex-shrink-0">
                  {msg.role === 'user' ? <User className="w-5 h-5 text-blue-200" /> : getAgentIcon(msg.sender)}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold mb-1 opacity-70 uppercase tracking-wider">
                    {msg.sender}
                </span>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                
                {/* Visual indicator for Tool Calls */}
                {msg.toolCall && (
                    <div className="mt-3 bg-slate-900/50 rounded p-2 text-xs font-mono text-cyan-400 border border-slate-600/50">
                        <div className="flex items-center gap-2 mb-1">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Dispatching to Sub-Agent</span>
                        </div>
                        <div>Function: {msg.toolCall.name}</div>
                        <div className="opacity-70 truncate">{JSON.stringify(msg.toolCall.args)}</div>
                    </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-700 rounded-2xl rounded-bl-none p-4 flex gap-2 items-center text-slate-400 text-sm">
                <Server className="w-4 h-4 animate-spin" />
                <span>Coordinator is analyzing request...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900 border-t border-slate-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="E.g., Book an appointment with Dr. House for tomorrow..."
            className="flex-1 bg-slate-800 text-white border border-slate-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent placeholder-slate-500 transition-all"
            disabled={loading}
          />
          <button
            onClick={onSend}
            disabled={loading || !input.trim()}
            className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg px-6 py-3 transition-colors flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
