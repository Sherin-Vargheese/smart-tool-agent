import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2, Sparkles, Sun, Moon, Terminal, X, Search, Calculator, Cloud, Database } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Step {
  thought: string;
  tool: string;
  input: string;
  observation: string;
}

interface Message {
  role: 'user' | 'bot';
  content: string;
  steps?: Step[];
}

const API_URL = 'http://127.0.0.1:8000/chat';

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [currentSteps, setCurrentSteps] = useState<Step[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    if (!isLoading) {
      inputRef.current?.focus();
    }
  }, [messages, isLoading]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);
  const toggleLogs = () => setShowLogs(!showLogs);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);
    setCurrentSteps([]); 

    try {
      const response = await axios.post(API_URL, { message: userMessage });
      const { output, steps } = response.data;
      setMessages(prev => [...prev, { role: 'bot', content: output, steps }]);
      if (steps) setCurrentSteps(steps);
    } catch (error) {
      let errorMessage = "Error connecting to the agent.";
      if (axios.isAxiosError(error) && error.response && error.response.data && error.response.data.detail) {
        errorMessage = error.response.data.detail;
      }
      setMessages(prev => [...prev, { role: 'bot', content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  const getToolIcon = (tool: string) => {
    if (tool.includes('search')) return <Search className="w-3 h-3" />;
    if (tool.includes('calculator')) return <Calculator className="w-3 h-3" />;
    if (tool.includes('weather')) return <Cloud className="w-3 h-3" />;
    if (tool.includes('database')) return <Database className="w-3 h-3" />;
    return <Terminal className="w-3 h-3" />;
  };

  return (
    <div className={`flex flex-col h-screen font-sans transition-colors duration-300 ${
      isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Header */}
      <header className={`flex items-center justify-between px-6 py-4 border-b z-10 shadow-sm ${
        isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-tight">Smart Tool Agent</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleLogs}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 uppercase tracking-wider ${
              showLogs ? 'bg-indigo-600 text-white' : isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'
            }`}
          >
            <Terminal className="w-4 h-4" />
            {showLogs ? 'Hide Activity' : 'Show Activity'}
          </button>
          <button onClick={toggleTheme} className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'bg-slate-800 text-yellow-400' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Chat Area */}
        <div className={`flex flex-col transition-all duration-500 ease-in-out ${showLogs ? 'w-1/2' : 'w-full'}`}>
          <main ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 max-w-4xl mx-auto w-full">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full opacity-40 text-center">
                <Bot className="w-12 h-12 text-indigo-500 mb-4" />
                <h2 className="text-xl font-bold">Ask me something!</h2>
              </div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex flex-col max-w-[90%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`px-4 py-3 rounded-2xl text-sm shadow-sm transition-all overflow-x-auto ${
                    msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : isDarkMode 
                      ? 'bg-slate-800 text-slate-100 border-slate-700 prose prose-invert max-w-none' 
                      : 'bg-white border-slate-200 border max-w-none'
                  }`}>
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm]} 
                      components={{
                        table: ({node, ...props}) => (
                          <div className="overflow-x-auto my-2 rounded-lg border border-slate-200 dark:border-[#000000]">
                            <table className="min-w-full divide-y divide-slate-200 dark:divide-[#000000]" {...props} />
                          </div>
                        ),
                        thead: ({node, ...props}) => <thead className="bg-slate-100 dark:bg-slate-800/50" {...props} />,
                        th: ({node, ...props}) => (
                          <th 
                            className="px-3 py-2 text-left text-[10px] font-black uppercase tracking-wider" 
                            style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                            {...props} 
                          />
                        ),
                        td: ({node, ...props}) => (
                          <td 
                            className="px-3 py-2 text-xs border-t border-slate-200 dark:border-[#000000] font-medium" 
                            style={{ color: isDarkMode ? '#ffffff' : '#000000' }}
                            {...props} 
                          />
                        ),
                      }}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start gap-3 animate-pulse">
                <div className={`px-5 py-3 rounded-2xl border flex items-center gap-2 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                  <span className={`text-xs font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Processing...</span>
                </div>
              </div>
            )}
          </main>
          <footer className={`p-4 border-t ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="max-w-4xl mx-auto relative flex items-center group">
              <input ref={inputRef} type="text" className={`w-full px-5 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 pr-16 transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-slate-100 border-slate-200 text-slate-800'}`} placeholder="Ask a question..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} disabled={isLoading} />
              <button onClick={handleSendMessage} disabled={isLoading} className="absolute right-2 p-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white shadow-md active:scale-95"><Send className="w-5 h-5" /></button>
            </div>
            <p className="text-center text-[10px] opacity-40 mt-4 tracking-[0.05em] font-medium">
              © 2026 Sherin Vargheese. All rights reserved.
            </p>
          </footer>
        </div>

        {/* Activity Sidebar (The "Terminal" Panel) */}
        {showLogs && (
          <aside className={`w-1/2 flex flex-col border-l transition-all animate-in slide-in-from-right duration-500 ${
            isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xl'
          }`}>
            <div className={`flex items-center justify-between px-4 py-3 border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-indigo-500" />
                <h3 className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Agent Activity Log</h3>
              </div>
              <button onClick={() => setShowLogs(false)} className={`p-1 rounded-md transition-colors ${isDarkMode ? 'hover:bg-slate-800 text-slate-500' : 'hover:bg-slate-100 text-slate-400'}`}>
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-[11px]">
              {currentSteps.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center h-full opacity-30 italic">
                  Waiting for activity...
                </div>
              )}
              {currentSteps.map((step, sIdx) => (
                <div key={sIdx} className="space-y-3 animate-in fade-in duration-300">
                  {/* Thought */}
                  <div className={`p-3 rounded-lg border ${isDarkMode ? 'bg-slate-800/30 border-slate-700/50' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="text-indigo-600 dark:text-indigo-400 font-bold mb-1 flex items-center gap-1.5 uppercase text-[9px]">
                       <Sparkles className="w-3 h-3" /> Thought Process
                    </div>
                    <div className={`leading-relaxed italic ${isDarkMode ? 'text-slate-300' : 'text-slate-700 font-medium'}`}>
                      {step.thought.split('Action:')[0]}
                    </div>
                  </div>
                  
                  {/* Tool Usage */}
                  <div className="flex gap-2">
                    <div className={`flex-1 p-2 rounded-lg border ${isDarkMode ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'}`}>
                      <div className="text-indigo-600 dark:text-indigo-400 font-bold mb-1 flex items-center gap-1.5 uppercase text-[9px]">
                        {getToolIcon(step.tool)} Action: {step.tool}
                      </div>
                      <div className={`${isDarkMode ? 'text-slate-400' : 'text-indigo-900/60 font-bold'}`}>Input: {step.input}</div>
                    </div>
                  </div>

                  {/* Observation */}
                  <div className={`p-3 rounded-lg border ${isDarkMode ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-100'}`}>
                    <div className="text-emerald-600 dark:text-emerald-400 font-bold mb-1 flex items-center gap-1.5 uppercase text-[9px]">
                       <Terminal className="w-3 h-3" /> Observation (Result)
                    </div>
                    <div className={`break-words line-clamp-6 hover:line-clamp-none cursor-pointer transition-all ${isDarkMode ? 'text-slate-300' : 'text-emerald-900 font-medium'}`}>
                      {step.observation}
                    </div>
                  </div>
                  <div className={`h-px w-full ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`} />
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 animate-pulse font-bold text-[9px] uppercase">
                   <Loader2 className="w-3 h-3 animate-spin" /> Thinking and analyzing...
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
