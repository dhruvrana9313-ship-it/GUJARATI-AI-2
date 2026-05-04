/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Languages, 
  History, 
  Sun, 
  Moon, 
  Trash2, 
  Download, 
  Mic, 
  MicOff, 
  Copy, 
  Check, 
  X, 
  ArrowRightLeft,
  Volume2,
  Clock,
  Menu,
  ChevronLeft
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from './lib/utils';
import { InputType, TranslationHistoryItem, TranslationResult } from './types';
import { translateToGujarati } from './services/gemini';

// --- Components ---

const Header = ({ darkMode, setDarkMode, toggleSidebar }: { darkMode: boolean, setDarkMode: (v: boolean) => void, toggleSidebar: () => void }) => (
  <header className="h-16 px-4 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between sticky top-0 z-40">
    <div className="flex items-center gap-3">
      <button 
        onClick={toggleSidebar}
        className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
        id="toggle-sidebar"
      >
        <Menu className="w-5 h-5" />
      </button>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 dark:shadow-none">
          <span className="text-white font-bold text-xl">G</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">
          Gujarati<span className="text-blue-600">Connect</span>
        </h1>
      </div>
    </div>
    
    <div className="flex items-center gap-4">
      <div className="hidden sm:flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
        <button 
          onClick={() => setDarkMode(false)} 
          className={cn("px-3 py-1 text-xs font-medium rounded transition-all", !darkMode ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white" : "text-slate-500")}
        >
          Light
        </button>
        <button 
          onClick={() => setDarkMode(true)} 
          className={cn("px-3 py-1 text-xs font-medium rounded transition-all", darkMode ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white" : "text-slate-500")}
        >
          Dark
        </button>
      </div>

      <button 
        onClick={() => setDarkMode(!darkMode)}
        className="icon-btn p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        id="theme-toggle-icon"
      >
        {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    </div>
  </header>
);

const HistorySidebar = ({ 
  history, 
  clearHistory, 
  onSelect, 
  isOpen, 
  onClose,
  downloadHistory
}: { 
  history: TranslationHistoryItem[], 
  clearHistory: () => void, 
  onSelect: (item: TranslationHistoryItem) => void,
  isOpen: boolean,
  onClose: () => void,
  downloadHistory: () => void
}) => (
  <>
    {/* Mobile Overlay */}
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 lg:hidden"
        />
      )}
    </AnimatePresence>

    <motion.aside 
      className={cn(
        "fixed inset-y-0 left-0 w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 lg:relative lg:translate-x-0 transition-transform duration-300 flex flex-col",
        !isOpen && "-translate-x-full"
      )}
    >
      <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <History className="w-5 h-5 text-blue-600" />
          History
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={downloadHistory}
            className="text-[10px] font-bold text-blue-600 hover:text-blue-700 uppercase"
          >
            Export
          </button>
          <button onClick={onClose} className="lg:hidden p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm py-12">
            <Clock className="w-8 h-8 mb-2 opacity-20" />
            <p>No history</p>
          </div>
        ) : (
          history.map((item) => (
            <motion.button
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => {
                onSelect(item);
                if (window.innerWidth < 1024) onClose();
              }}
              className="w-full text-left p-3 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all group"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  {item.inputType === InputType.VOICE ? 'Voice Input' : 'Text Input'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {format(new Date(item.timestamp), 'dd MMM, HH:mm')}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                {item.originalText}
              </p>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400 truncate">
                {item.translatedText}
              </p>
            </motion.button>
          ))
        )}
      </div>

      {history.length > 0 && (
        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <button 
            onClick={clearHistory}
            className="w-full py-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900/20"
          >
            Clear History
          </button>
        </div>
      )}
    </motion.aside>
  </>
);

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [activeTranslation, setActiveTranslation] = useState<TranslationResult | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const [copied, setCopied] = useState(false);
  
  const recognitionRef = useRef<any>(null);

  // Initialize history and theme from local storage
  useEffect(() => {
    const savedHistory = localStorage.getItem('translation_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') setDarkMode(true);
  }, []);

  // Persist settings
  useEffect(() => {
    localStorage.setItem('translation_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US'; // Default, will detect language on backend translation anyway

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        setInputText(transcript);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setInputText('');
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleTranslate = async (overrideText?: string, inputType: InputType = InputType.TEXT) => {
    const textToTranslate = overrideText || inputText;
    if (!textToTranslate.trim()) return;

    setIsTranslating(true);
    try {
      const result = await translateToGujarati(textToTranslate);
      setActiveTranslation(result);
      
      const newHistoryItem: TranslationHistoryItem = {
        id: crypto.randomUUID(),
        originalText: textToTranslate,
        translatedText: result.translatedText,
        sourceLanguage: result.sourceLanguage,
        inputType,
        timestamp: new Date().toISOString(),
      };
      
      setHistory(prev => [newHistoryItem, ...prev]);
    } catch (error) {
      console.error("Translation failed:", error);
      alert("Failed to translate. Please try again.");
    } finally {
      setIsTranslating(false);
    }
  };

  const copyToClipboard = () => {
    if (!activeTranslation) return;
    navigator.clipboard.writeText(activeTranslation.translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadHistoryAsFile = () => {
    const content = history.map(item => {
      const date = format(new Date(item.timestamp), 'dd MMM yyyy, HH:mm');
      return `[${date}] (${item.inputType})\nOriginal (${item.sourceLanguage}): ${item.originalText}\nGujarati: ${item.translatedText}\n-------------------`;
    }).join('\n\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GujaratiConnect_History_${format(new Date(), 'yyyyMMdd')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear your entire history?")) {
      setHistory([]);
    }
  };

  const selectHistoryItem = (item: TranslationHistoryItem) => {
    setInputText(item.originalText);
    setActiveTranslation({
      translatedText: item.translatedText,
      sourceLanguage: item.sourceLanguage
    });
  };

  return (
    <div className="flex max-h-screen overflow-hidden text-slate-900 dark:text-slate-100 font-sans">
      <HistorySidebar 
        history={history} 
        clearHistory={clearHistory}
        onSelect={selectHistoryItem}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        downloadHistory={downloadHistoryAsFile}
      />

      <main className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
        <Header 
          darkMode={darkMode} 
          setDarkMode={setDarkMode} 
          toggleSidebar={() => setSidebarOpen(true)}
        />

        <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 lg:p-8 flex flex-col gap-6">
          <section className="glass-card p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full border border-blue-100 dark:border-blue-800 uppercase tracking-wider">
                  Auto-Detect Language
                </span>
                {activeTranslation && (
                  <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold rounded-full border border-slate-200 dark:border-slate-700 uppercase tracking-wider">
                    {activeTranslation.sourceLanguage}
                  </span>
                )}
              </div>
              {inputText && (
                <button 
                  onClick={() => setInputText('')}
                  className="text-slate-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
            
            <div className="relative">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type here or use the microphone to start transcribing..."
                className="w-full h-40 p-4 text-lg lg:text-xl border-0 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl focus:ring-4 focus:ring-blue-100/50 dark:focus:ring-blue-900/20 resize-none placeholder:text-slate-300 dark:placeholder:text-slate-700 outline-none transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleTranslate();
                  }
                }}
              />
              
              <button 
                onClick={toggleListening}
                className={cn(
                  "absolute bottom-4 right-4 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-90",
                  isListening 
                    ? "bg-red-500 text-white shadow-red-100 dark:shadow-none" 
                    : "bg-slate-100 dark:bg-slate-800 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                )}
              >
                {isListening ? <MicOff className="w-6 h-6 animate-pulse" /> : <Mic className="w-6 h-6" />}
              </button>
            </div>

            <button
              disabled={!inputText || isTranslating}
              onClick={() => handleTranslate(undefined, isListening ? InputType.VOICE : InputType.TEXT)}
              className="btn-primary w-full flex items-center justify-center gap-2 group"
            >
              {isTranslating ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Translate to Gujarati</span>
                  <ArrowRightLeft className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </section>

          {/* Results Section */}
          <div className="grid lg:grid-cols-2 gap-6 pb-12">
            <AnimatePresence mode="wait">
              {activeTranslation ? (
                <>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card p-6 border-l-4 border-l-slate-300 dark:border-l-slate-700"
                  >
                    <h3 className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-3">Input Text</h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                      {history[0]?.originalText || inputText}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card p-6 border-l-4 border-l-blue-500 bg-blue-50/20 dark:bg-blue-900/10"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-[10px] uppercase font-black text-blue-500 tracking-widest">Gujarati Output</h3>
                      <button 
                        onClick={copyToClipboard}
                        className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>
                    <p className="text-slate-800 dark:text-white text-2xl font-medium leading-relaxed">
                      {activeTranslation.translatedText}
                    </p>
                    
                    <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Clock className="w-4 h-4" />
                        <span className="text-[10px] font-medium">
                          Translated at {format(new Date(), 'dd MMM yyyy, HH:mm')}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-3 py-1.5 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm hover:border-blue-400 transition-colors uppercase tracking-wider">
                          Listen
                        </button>
                        <button className="px-3 py-1.5 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm hover:border-blue-400 transition-colors uppercase tracking-wider">
                          Share
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </>
              ) : (
                <div className="lg:col-span-2 flex flex-col items-center justify-center py-20 text-slate-300 dark:text-slate-800">
                  <Languages className="w-16 h-16 mb-4 opacity-50" />
                  <p className="text-lg font-medium">No active translation</p>
                  <p className="text-sm">Speak or type above to start</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 py-6 text-center text-slate-400 text-[10px] font-medium uppercase tracking-widest">
          <p>© 2026 GujaratiConnect AI • Precision Language Engine</p>
        </footer>
      </main>
    </div>
  );
}
