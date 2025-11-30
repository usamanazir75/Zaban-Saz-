import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Volume2 } from 'lucide-react';
import { ChatMessage, MessageRole } from '../types';
import { sendMessageToTutor } from '../services/geminiService';

const ChatTutor: React.FC = () => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: MessageRole.MODEL,
      text: '**Ciao!** میں آپ کا اطالوی استاد ہوں۔ آپ مجھ سے کچھ بھی پوچھ سکتے ہیں!',
      timestamp: Date.now()
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Prepare history for API
      const history = messages.map(m => ({
        role: m.role === MessageRole.USER ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const responseText = await sendMessageToTutor(history, userMsg.text);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: responseText || "معاف کیجئے، مجھے سمجھ نہیں آیا۔",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: MessageRole.MODEL,
        text: "انٹرنیٹ کنکشن کا مسئلہ ہے۔ براہ کرم دوبارہ کوشش کریں۔",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const playTTS = (text: string) => {
    // Extract Italian words (simple regex for latin chars) or speak whole text
    // Optimally, the API should return clean text for TTS, but we will try to speak the whole block using Italian voice if it looks like Italian, otherwise ignore.
    // Better approach: Speak only the bolded parts or just use Italian voice for everything but it might sound weird for Urdu.
    // For this demo: We assume the bot returns mostly Urdu, with Italian words. 
    // We will just try to speak the message.
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'it-IT'; // Speak in Italian accent
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative pb-20">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm sticky top-0 z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white text-xl">
                🤖
            </div>
            <div>
                <h2 className="font-bold text-lg text-gray-800">اطالوی استاد</h2>
                <p className="text-xs text-green-600 font-bold">آن لائن</p>
            </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.role === MessageRole.USER ? 'justify-start' : 'justify-end'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-4 shadow-sm relative ${
                msg.role === MessageRole.USER
                  ? 'bg-green-500 text-white rounded-tr-none'
                  : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
              }`}
            >
              {/* Render Markdown-like bolding */}
              <div 
                className="whitespace-pre-wrap leading-relaxed text-sm md:text-base"
                dangerouslySetInnerHTML={{ 
                    __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                 }} 
              />
              
              {msg.role === MessageRole.MODEL && (
                  <button 
                    onClick={() => playTTS(msg.text.replace(/[*#]/g, ''))}
                    className="mt-2 text-green-600 hover:bg-green-50 p-1 rounded-full transition-colors"
                  >
                      <Volume2 size={16} />
                  </button>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex w-full justify-end">
             <div className="bg-white rounded-2xl p-4 rounded-tl-none border border-gray-100 shadow-sm">
                <div className="flex space-x-1 space-x-reverse">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100 flex items-center gap-2">
        <button className="p-3 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
            <Mic size={24} />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="یہاں لکھیں..."
          className="flex-1 bg-gray-100 rounded-full px-5 py-3 text-right focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
        />
        <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`p-3 rounded-full transition-all ${
                input.trim() && !isLoading ? 'bg-green-500 text-white shadow-lg hover:bg-green-600' : 'bg-gray-200 text-gray-400'
            }`}
        >
          <Send size={24} className={input.trim() && !isLoading ? '-ml-1' : ''} />
        </button>
      </div>
    </div>
  );
};

export default ChatTutor;