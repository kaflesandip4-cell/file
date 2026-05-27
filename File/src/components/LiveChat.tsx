import React, { useState, useRef, useEffect } from "react";
import { User, ChatMessage } from "../types";
import { MessageSquare, Sparkles, Send, BrainCircuit } from "lucide-react";

interface LiveChatProps {
  user: User;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string, target: string) => Promise<void>;
  lang: "en" | "np";
}

export default function LiveChat({ user, chatMessages, onSendMessage, lang }: LiveChatProps) {
  const [inputText, setInputText] = useState("");
  const [recipient, setRecipient] = useState("Sikshya AI Guru");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const finalMsg = customText || inputText;
    if (!finalMsg.trim()) return;

    setInputText("");
    setLoading(true);
    await onSendMessage(finalMsg, recipient);
    setLoading(false);
  };

  const quickPrompts = [
    {
      en: "Explain the Newton Gravity Formula",
      np: "न्युटनको गुरुत्वाकर्षण सुत्र बुझाइदिनुहोस्"
    },
    {
      en: "How to balance chemical equations quickly?",
      np: "रासायनिक ब्यालेन्स गर्ने सजिलो उपाय के हो?"
    },
    {
      en: "Can you give me Arithmetic Progression rules?",
      np: "अंकगणितीय श्रेणीको सुत्रहरू के हुन्?"
    }
  ];

  return (
    <div id="classroom-chat-view" className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm min-h-[500px]">
      
      {/* LEFT: Target Channel Selector & Quick Prep Rules */}
      <div className="lg:col-span-4 border-r border-slate-100 dark:border-slate-800 pr-0 lg:pr-6 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-widest flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-indigo-600" />
            {lang === "en" ? "Academic Channels" : "च्यानलहरू"}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {lang === "en" ? "Select who you want to consult with." : "तपाईं कोसँग कुराकानी गर्न चाहनुहुन्छ रोज्नुहोस्।"}
          </p>
        </div>

        <div className="space-y-2">
          {/* Sokratis AI Guru Selector */}
          <button
            id="channel-ai-guru-btn"
            onClick={() => setRecipient("Sikshya AI Guru")}
            className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3 ${
              recipient === "Sikshya AI Guru"
                ? "bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:border-indigo-900"
                : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/60 border-transparent text-slate-700 dark:text-slate-300"
            }`}
          >
            <div className="w-9 h-9 bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-center">
              ✨
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Sikshya AI Guru ({lang === "en" ? "AI Tutor" : "शिक्षा एआई गुरु"})
              </h4>
              <p className="text-3xs text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">
                ● {lang === "en" ? "Powered by Gemini (Online)" : "एआई प्रशिक्षक सक्रिय छ"}
              </p>
            </div>
          </button>

          {/* Group Classroom board Selector */}
          <button
            id="channel-classroom-btn"
            onClick={() => setRecipient("Classroom Live Board")}
            className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3 ${
              recipient === "Classroom Live Board"
                ? "bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:border-indigo-900"
                : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/60 border-transparent text-slate-700 dark:text-slate-300"
            }`}
          >
            <div className="w-9 h-9 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg flex items-center justify-center font-bold text-center">
              💬
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {lang === "en" ? "Classroom Discussion Board" : "साझा कक्षा कोठा"}
              </h4>
              <p className="text-3xs text-slate-400 mt-0.5">
                {lang === "en" ? "Talk to everyone in real-time" : "शिक्षक र विद्यार्थी छलफल"}
              </p>
            </div>
          </button>
        </div>

        {/* Quick Tutoring Study Prompts */}
        {recipient === "Sikshya AI Guru" && (
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              {lang === "en" ? "Socratic Lesson Prompts" : "द्रुत प्रश्नहरू"}
            </span>
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                id={`btn-quick-prompt-${idx}`}
                onClick={() => handleSend(undefined, lang === "en" ? p.en : p.np)}
                className="w-full text-left p-3 rounded-lg border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50/40 dark:hover:bg-slate-800/40 transition-all text-xs"
              >
                {lang === "en" ? p.en : p.np}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Active Chat Messages Panel */}
      <div className="lg:col-span-8 flex flex-col justify-between h-[450px]">
        
        {/* Messages list */}
        <div className="space-y-3 overflow-y-auto flex-1 pr-2 pb-4">
          <div className="p-3 bg-indigo-50/60 dark:bg-slate-800/40 border border-indigo-100/40 dark:border-indigo-900/40 rounded-xl text-3xs text-indigo-700 dark:text-indigo-400">
            {lang === "en" 
              ? `You are conversing inside the "${recipient}" segment. Ask anything about SEE Physics, Chemistry, geometry or AP sequences.`
              : `तपाईं अहिले "${recipient}" मा हुनुहुन्छ। एसईई विज्ञान, गुरुत्वाकर्षण, रासायनिक समीकरण र बीजगणितका जुनसुकै प्रश्न सोध्न सक्नुहुन्छ।`}
          </div>

          {chatMessages.map((msg) => {
            const isSelf = msg.author.toLowerCase().includes(user.username) || msg.author === user.name;
            const isAI = msg.author === "Sikshya AI Guru";

            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${
                  isSelf ? "ml-auto items-end" : "mr-auto items-start"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1 text-4xs font-bold text-slate-400">
                  <span>{msg.author}</span>
                  <span>•</span>
                  <span>{msg.date}</span>
                </div>
                <div
                  className={`p-3 rounded-2xl text-xs leading-normal whitespace-pre-wrap shadow-sm ${
                    isSelf 
                      ? "bg-indigo-600 text-white rounded-br-none" 
                      : isAI 
                        ? "bg-slate-900 border border-indigo-900/50 text-white rounded-bl-none font-sans" 
                        : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-2 mr-auto items-start py-2">
              <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs animate-spin font-bold">
                ⏳
              </div>
              <span className="text-3xs text-slate-400 italic">
                {lang === "en" ? "Sikshya AI Guru is solving mathematical models..." : "शिक्षा एआई गुरु जवाफ तयार गर्दै हुनुहुन्छ..."}
              </span>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        {/* Input panel */}
        <form onSubmit={handleSend} className="pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-3">
          <input
            type="text"
            required
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              recipient === "Sikshya AI Guru"
                ? (lang === "en" ? "Search / Ask anything to AI Guru..." : "शिक्षा एआई गुरुलाई सोध्नुहोस्...")
                : (lang === "en" ? "BroadCast message to open board..." : "कक्षा कोठामा सन्देश लेख्नुहोस्...")
            }
            className="flex-1 text-xs px-4 py-3 bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          <button
            id="chat-send-submit-btn"
            type="submit"
            disabled={loading}
            className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-md cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
}
