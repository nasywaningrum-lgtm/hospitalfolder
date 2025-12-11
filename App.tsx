
import React, { useState, useEffect } from 'react';
import AgentDiagram from './components/AgentDiagram';
import ChatInterface from './components/ChatInterface';
import { initializeClient, sendMessageToCoordinator } from './services/geminiService';
import { ChatMessage, AgentType } from './types';
import { Key } from 'lucide-react';

// REMOVED: Conflicting global declaration for Window interface.
// Accessing window.aistudio via type assertion (window as any) to avoid type conflicts.

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAgent, setActiveAgent] = useState<string | null>(AgentType.COORDINATOR);
  const [hasApiKey, setHasApiKey] = useState(false);

  // Initialize and check for API Key
  useEffect(() => {
    const checkApiKey = async () => {
        if ((window as any).aistudio) {
            const hasKey = await (window as any).aistudio.hasSelectedApiKey();
            setHasApiKey(hasKey);
            if (hasKey && process.env.API_KEY) {
                initializeClient(process.env.API_KEY);
            }
        } else {
             // Fallback for non-AI Studio environments (e.g. local dev if env is set manually)
             if(process.env.API_KEY) {
                 setHasApiKey(true);
                 initializeClient(process.env.API_KEY);
             }
        }
    };
    checkApiKey();
  }, []);

  const handleApiKeySelect = async () => {
    if ((window as any).aistudio) {
        await (window as any).aistudio.openSelectKey();
        // Assume success as per instructions
        setHasApiKey(true);
        if (process.env.API_KEY) {
            initializeClient(process.env.API_KEY);
        }
    }
  };


  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input,
      sender: 'User',
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setActiveAgent(AgentType.COORDINATOR); // Reset to coordinator at start of request

    try {
      // Small delay to let UI show "Coordinator Analyzing"
      await new Promise(r => setTimeout(r, 600));

      const responseMessages = await sendMessageToCoordinator(
        input,
        messages,
        (toolName, args) => {
            // Callback when a tool is selected
            setActiveAgent(toolName);
            // Reset active agent after animation duration
            setTimeout(() => {
                setActiveAgent(AgentType.COORDINATOR);
            }, 3000);
        }
      );

      setMessages(prev => [...prev, ...responseMessages]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        role: 'model',
        sender: 'System',
        content: "Error: Could not process request. Please ensure the API key is valid and try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setLoading(false);
    }
  };

  if (!hasApiKey) {
      return (
          <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
              <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-2xl max-w-md w-full text-center">
                  <div className="bg-cyan-900/30 p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center mb-6">
                      <Key className="w-10 h-10 text-cyan-400" />
                  </div>
                  <h1 className="text-2xl font-bold text-white mb-2">Hospital Agent Simulator</h1>
                  <p className="text-slate-400 mb-6">
                      To run this simulation, a Google Gemini API key is required. 
                      Please select a project with a valid API key.
                  </p>
                  <button 
                    onClick={handleApiKeySelect}
                    className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                      Select API Key
                  </button>
                  <div className="mt-4 text-xs text-slate-500">
                      <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 underline">
                          View Billing Documentation
                      </a>
                  </div>
              </div>
          </div>
      )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 flex flex-col">
      
      {/* App Header */}
      <header className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">
            Hospital System Agent
          </h1>
          <p className="text-slate-400 mt-1">Multi-Agent Architecture Simulation</p>
        </div>
        <div className="flex gap-2 text-xs font-mono">
            <span className="bg-slate-800 px-3 py-1 rounded border border-slate-700 text-green-400">System: ONLINE</span>
            <span className="bg-slate-800 px-3 py-1 rounded border border-slate-700 text-cyan-400">Model: Gemini 2.5 Flash</span>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 h-[calc(100vh-140px)] min-h-[600px]">
        
        {/* Left Column: Visualization */}
        <div className="lg:col-span-5 flex flex-col gap-4 h-full">
            <div className="flex-1 min-h-[300px]">
                <AgentDiagram activeAgentId={activeAgent} />
            </div>
            
            {/* Legend / Quick Tips */}
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 text-sm">
                <h4 className="font-semibold text-slate-300 mb-2">Try asking:</h4>
                <ul className="space-y-2 text-slate-400">
                    <li className="flex items-center gap-2 cursor-pointer hover:text-cyan-400 transition-colors" onClick={() => setInput("Register me as a new patient, John Doe.")}>
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                        "Register me as a new patient..."
                    </li>
                    <li className="flex items-center gap-2 cursor-pointer hover:text-cyan-400 transition-colors" onClick={() => setInput("Book an appointment with Dr. Smith for Friday.")}>
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                        "Book an appointment with Dr. Smith..."
                    </li>
                    <li className="flex items-center gap-2 cursor-pointer hover:text-cyan-400 transition-colors" onClick={() => setInput("Can you pull my latest lab results?")}>
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                        "Pull my latest lab results..."
                    </li>
                     <li className="flex items-center gap-2 cursor-pointer hover:text-cyan-400 transition-colors" onClick={() => setInput("I need to pay my invoice of $50.")}>
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
                        "I need to pay my invoice..."
                    </li>
                </ul>
            </div>
        </div>

        {/* Right Column: Chat */}
        <div className="lg:col-span-7 h-full">
          <ChatInterface 
            messages={messages} 
            input={input} 
            setInput={setInput} 
            onSend={handleSend} 
            loading={loading}
          />
        </div>

      </div>
    </div>
  );
};

export default App;
