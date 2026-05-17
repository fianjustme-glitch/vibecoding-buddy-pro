/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Zap, 
  Activity, 
  Layers, 
  ShieldCheck, 
  MessageSquare, 
  Terminal,
  Cpu,
  Monitor,
  AlertCircle,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<{role: 'user' | 'buddy', text: string}[]>([]);
  const [logs, setLogs] = useState<{timestamp: string, msg: string, type: 'info' | 'warn' | 'error'}[]>([]);
  const [activeTab, setActiveTab] = useState<'chat' | 'docs'>('chat');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const quickActions = [
    { label: "Refactor Modular", cmd: "Bantu saya refaktorisasi kode ini agar lebih modular dan clean." },
    { label: "Add Error Handling", cmd: "Tambahkan try-catch dan validasi input yang kuat untuk fungsi ini." },
    { label: "Check Android Env", cmd: "Optimalkan kode ini agar berjalan ringan di Termux/Acode Android." },
  ];

  const addLog = useCallback((msg: string, type: 'info' | 'warn' | 'error' = 'info') => {
    const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setLogs(prev => [...prev.slice(-4), { timestamp, msg, type }]);
  }, []);

  useEffect(() => {
    addLog("Buddy Core Logic: INITIALIZED", "info");
    addLog("Architecture Check: MODULAR_V2 enabled", "info");
  }, [addLog]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  const clearChat = () => {
    setMessages([]);
    addLog("Buffer cleared by user", "warn");
  };

  const handleSend = useCallback(async () => {
    if (!inputValue.trim() || isLoading) return;
    
    const userMessage = inputValue;
    setInputValue('');
    setIsLoading(true);
    addLog(`Sending frame: ${userMessage.slice(0, 20)}...`, "info");
    
    // Add user message to UI
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMessage,
          history: messages.map(m => ({ 
            role: m.role === 'user' ? 'user' : 'model', 
            parts: [{ text: m.text }] 
          }))
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Buddy offline');
      }
      
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'buddy', text: data.response }]);
      addLog("Payload received: SUCCESS", "info");
    } catch (error: any) {
      console.error("Gagal mengirim pesan:", error);
      addLog(`Transmission failure: ${error.message}`, "error");
      setMessages(prev => [...prev, { 
        role: 'buddy', 
        text: `**ERROR_COMM: ${error.message}**\n\nMaaf Partner, sepertinya ada masalah pada modul komunikasi saya. ${error.message.includes('Quota') ? 'Quota API kamu sepertinya sudah habis.' : 'Coba cek API Key atau jaringan kamu.'}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, messages, isLoading, addLog]);

  return (
    <div className="flex flex-col h-screen w-full bg-[#0A0A0B] text-slate-200 font-sans overflow-hidden">
      {/* Header Section */}
      <header className="flex items-center justify-between px-8 py-4 border-b border-white/10 bg-[#0F0F12] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
          <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            VibeCoding <span className="text-emerald-400 font-medium">Buddy Pro</span>
          </h1>
        </div>
        <div className="flex gap-6 items-center">
          <button 
            onClick={clearChat}
            className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-red-400 transition-colors"
            title="Clear Chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest text-slate-500">Session Status</span>
            <span className="text-xs font-mono text-emerald-400">ADAPTIVE_MODE: ON</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest text-slate-500">Architecture</span>
            <span className="text-xs font-mono text-blue-400">MODULAR_V2</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Project Analysis & Metrics */}
        <aside className="w-72 border-r border-white/5 bg-[#0D0D10] p-6 flex flex-col gap-8 overflow-y-auto hidden md:flex shrink-0">
          <section>
            <h2 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Activity className="w-3 h-3" /> Evaluasi Arsitektur
            </h2>
            <div className="space-y-3">
              <div className="p-3 rounded bg-red-500/5 border border-red-500/20">
                <p className="text-xs text-red-400 font-medium mb-1">Weak Error Handling</p>
                <p className="text-[10px] text-slate-500 leading-tight">Previous build crashed on null input integration.</p>
              </div>
              <div className="p-3 rounded bg-amber-500/5 border border-amber-500/20">
                <p className="text-xs text-amber-400 font-medium mb-1">Monolithic Logic</p>
                <p className="text-[10px] text-slate-500 leading-tight">Tight coupling between UI and data fetching.</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Zap className="w-3 h-3" /> Performance Targets
            </h2>
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between items-end">
                  <span className="text-xs text-slate-400 font-mono">Efficiency</span>
                  <span className="text-xs font-mono text-emerald-400">98%</span>
                </div>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '98%' }}
                    className="h-full bg-emerald-500"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between items-end">
                  <span className="text-xs text-slate-400 font-mono">Payload</span>
                  <span className="text-xs font-mono text-blue-400">&lt;2MB</span>
                </div>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '40%' }}
                    className="h-full bg-blue-500"
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="mt-auto p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
            <p className="text-[11px] leading-relaxed text-blue-200 italic">
              "Clean code is not what you write, but what you don't have to fix twice."
            </p>
          </div>
        </aside>

        {/* Central Interaction Area */}
        <div className="flex-1 flex flex-col bg-[#0A0A0B] relative overflow-hidden">
          <div ref={scrollRef} className="flex-1 p-6 md:p-10 flex flex-col items-center justify-start overflow-y-auto w-full scroll-smooth">
            <div className="max-w-2xl w-full flex flex-col items-center">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center mb-6 shadow-2xl"
              >
                <Monitor className="w-10 h-10 text-white" />
              </motion.div>
              
              <motion.h2 
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-2xl md:text-3xl font-light text-white mb-4 italic leading-tight text-center"
              >
                "Siap membangun aplikasi bersih & tangguh, Partner."
              </motion.h2>
              
              <motion.p 
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 text-sm leading-relaxed mb-10 text-center"
              >
                Saya sudah memetakan strategi modular untuk proyek kita. Sebelum kita menyentuh baris kode pertama, mari sinkronkan visi kita agar arsitektur kali ini tidak memiliki celah kegagalan yang sama.
              </motion.p>

              {/* Interactive Prompts */}
              <div className="w-full space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                  {quickActions.map((action, i) => (
                    <button 
                      key={i}
                      onClick={() => setInputValue(action.cmd)}
                      className="p-3 text-[10px] font-mono border border-white/5 bg-[#141418] hover:bg-emerald-500/10 hover:border-emerald-500/30 rounded-lg transition-all text-slate-400 hover:text-emerald-400 text-left leading-tight"
                    >
                      <span className="block opacity-50 mb-1">EXEC_CMD:</span>
                      {action.label}
                    </button>
                  ))}
                </div>

                <div className="flex border-b border-white/5 mb-6">
                  <button 
                    onClick={() => setActiveTab('chat')}
                    className={`px-4 py-2 text-[11px] font-semibold tracking-wider uppercase transition-all border-b-2 ${activeTab === 'chat' ? 'border-emerald-500 text-white' : 'border-transparent text-slate-500'}`}
                  >
                    Interaction
                  </button>
                  <button 
                    onClick={() => setActiveTab('docs')}
                    className={`px-4 py-2 text-[11px] font-semibold tracking-wider uppercase transition-all border-b-2 ${activeTab === 'docs' ? 'border-blue-500 text-white' : 'border-transparent text-slate-500'}`}
                  >
                    Architectural Docs
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {activeTab === 'chat' ? (
                    <motion.div 
                      key="chat-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4 pb-20"
                    >
                      {messages.length === 0 && (
                        <div className="space-y-4">
                          <PromptCard 
                            id="QUESTION_01" 
                            color="emerald" 
                            text="Proyek apa yang sedang kita bangun sekarang?" 
                            onClick={() => setInputValue("Kita sedang membangun proyek...")}
                          />
                          <PromptCard 
                            id="QUESTION_02" 
                            color="blue" 
                            text="Apa evaluasi spesifik dari kegagalan kemarin yang ingin diperbaiki pertama kali?" 
                            onClick={() => setInputValue("Evaluasi dari proyek kemarin adalah...")}
                          />
                        </div>
                      )}
                      
                      <div className="space-y-4 relative">
                        <AnimatePresence mode="popLayout">
                          {messages.map((msg, i) => (
                            <motion.div 
                              key={i}
                              initial={{ x: msg.role === 'user' ? 10 : -10, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              className={`p-4 rounded-lg text-sm flex gap-3 items-start ${
                                msg.role === 'user' 
                                  ? 'bg-blue-500/5 border border-blue-500/10 ml-10' 
                                  : 'bg-[#141418] border border-white/5 mr-10'
                              }`}
                            >
                              {msg.role === 'buddy' ? (
                                <Monitor className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
                              ) : (
                                <Zap className="w-4 h-4 text-blue-400 mt-1 shrink-0" />
                              )}
                              <div className="flex-1 prose prose-invert prose-sm max-w-none leading-relaxed">
                                <ReactMarkdown>{msg.text}</ReactMarkdown>
                              </div>
                            </motion.div>
                          ))}
                          {isLoading && (
                            <motion.div 
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="flex gap-2 p-4 italic text-slate-500 text-xs items-center"
                            >
                              <div className="flex gap-1">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" />
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                              </div>
                              Buddy is thinking...
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="docs-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6 pb-20"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <DocItem title="Modular Pattern" desc="Pemisahan logika bisnis dari UI. Memastikan setiap komponen memiliki satu tanggung jawab (Single Responsibility)." />
                        <DocItem title="Robust Defensive" desc="Penggunaan try-catch global dan validasi skema input untuk mencegah 'Silent Crashes' pada runtime Android." />
                        <DocItem title="Memory Isolation" desc="Optimasi garbage collection dengan menghindari closure berlebih dan state yang tidak digunakan." />
                        <DocItem title="Dependency Pruning" desc="Hanya menggunakan library esensial untuk menjaga payload size < 2MB di koneksi mobile." />
                      </div>
                      <div className="p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                        <h3 className="text-emerald-400 text-xs font-mono mb-3 font-bold">CURRENT_ARCHITECTURE_STATS</h3>
                        <div className="space-y-2 text-[10px] font-mono text-slate-500">
                          <p>[OK] Error Boundaries: ENABLED</p>
                          <p>[OK] Lazy Loading: ACTIVE</p>
                          <p>[OK] Type Safety: STRICT</p>
                          <p>[OK] SSR Optimization: NONE (Client Only Mode)</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Footer / Input Bar */}
          <div className="p-6 border-t border-white/5 bg-[#0F0F12] shrink-0">
            {/* Terminal Live Log */}
            <div className="max-w-3xl mx-auto mb-4 bg-black/40 rounded-lg p-3 border border-white/5 font-mono text-[10px] space-y-1">
              {logs.map((log, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-slate-600">[{log.timestamp}]</span>
                  <span className={
                    log.type === 'error' ? 'text-red-400' : 
                    log.type === 'warn' ? 'text-amber-400' : 
                    'text-emerald-400'
                  }>
                    {log.type === 'error' ? 'ERR' : log.type === 'warn' ? 'WRN' : 'INF'}
                  </span>
                  <span className="text-slate-400">{log.msg}</span>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-2 items-center">
                  <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-emerald-500/50 italic animate-pulse">Processing upstream payload...</span>
                </div>
              )}
            </div>

            <div className="max-w-3xl mx-auto flex items-center gap-4 bg-[#1A1A20] rounded-xl px-6 py-3 border border-white/10 group focus-within:border-emerald-500/50 transition-colors">
              <span className="text-emerald-500 font-mono text-sm">$</span>
              <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Tuliskan detail proyek atau evaluasi kegagalan di sini..."
                className="bg-transparent border-none outline-none text-sm text-slate-200 placeholder:text-slate-500 italic flex-1"
              />
              <div className="hidden sm:flex gap-2">
                <div className="px-3 py-1 bg-white/5 rounded text-[10px] font-mono text-slate-400 border border-white/5 uppercase">
                  Enter to send
                </div>
              </div>
              <button 
                onClick={handleSend}
                className="p-1 hover:text-emerald-400 transition-colors text-slate-500"
              >
                <Terminal className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Context Stack */}
        <aside className="w-64 border-l border-white/5 bg-[#0D0D10] p-6 hidden lg:flex flex-col shrink-0">
          <h2 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-6 flex items-center gap-2">
            <Layers className="w-3 h-3" /> Dependency Stack
          </h2>
          <div className="space-y-10">
            <div>
              <p className="text-xs text-white font-medium mb-3 flex items-center gap-2">
                <Cpu className="w-3 h-3 text-blue-400" /> Environment
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-[11px] text-slate-400">
                  <div className="w-1 h-1 bg-blue-400 rounded-full"></div> Acode / Termux (Android)
                </li>
                <li className="flex items-center gap-2 text-[11px] text-slate-400">
                  <div className="w-1 h-1 bg-blue-400 rounded-full"></div> Node.js Runtime
                </li>
              </ul>
            </div>
            
            <div className="pt-6 border-t border-white/5">
              <p className="text-xs text-white font-medium mb-3 flex items-center gap-2">
                <ShieldCheck className="w-3 h-3 text-emerald-400" /> Safety Rules
              </p>
              <div className="space-y-3">
                <SafetyRule label="TRY_CATCH_FORCE" checked />
                <SafetyRule label="MODULAR_SYMLINK" checked />
                <SafetyRule label="NULL_VAL_STRICT" checked />
              </div>
            </div>

            <div className="pt-6 border-t border-white/5 mt-auto">
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <p className="text-[10px] text-red-300 font-medium">Critical: No Data Loss allowed in this build.</p>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

function DocItem({ title, desc }: { title: string, desc: string }) {
  return (
    <div className="p-4 bg-[#141418] border border-white/5 rounded-lg">
      <h3 className="text-xs text-white font-medium mb-1 font-mono">{title}</h3>
      <p className="text-[10px] text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}

function PromptCard({ id, color, text, onClick }: { id: string, color: 'emerald' | 'blue', text: string, onClick: () => void }) {
  const accentColor = color === 'emerald' ? 'text-emerald-500' : 'text-blue-500';
  const hoverBorder = color === 'emerald' ? 'hover:border-emerald-500/50' : 'hover:border-blue-500/50';

  return (
    <motion.div 
      whileHover={{ x: 4 }}
      onClick={onClick}
      className={`group p-5 bg-[#141418] border border-white/5 rounded-xl ${hoverBorder} transition-all text-left cursor-pointer`}
    >
      <span className={`text-[10px] ${accentColor} font-mono block mb-1 uppercase`}>{id}</span>
      <p className="text-sm text-slate-200">{text}</p>
    </motion.div>
  );
}

function SafetyRule({ label, checked }: { label: string, checked?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-slate-500 font-mono uppercase">{label}</span>
      <div className={`w-6 h-3 rounded-full border transition-colors ${checked ? 'bg-emerald-500/20 border-emerald-500/40' : 'bg-white/5 border-white/10'}`}>
        {checked && <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full m-0.5 ml-3.5" />}
      </div>
    </div>
  );
}
