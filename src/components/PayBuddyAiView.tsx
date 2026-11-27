import React, { useState, useRef, useEffect } from 'react';
import { BOTPRESS_EMBED_URL } from '../config';
import type { ChatMessage } from '../types';
import {
  Bot,
  User,
  Send,
  Sparkles,
  ShieldCheck,
  Info,
} from 'lucide-react';

export const PayBuddyAiView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-welcome',
      sender: 'bot',
      text: 'Namaste! I am PayBuddy AI, your gig payout auditing companion. I can help explain your Fairness Score, verify rate-card calculations, calculate fuel burn, or guide you through filing an evidence-backed dispute. How can I assist your shift today?',
      timestamp: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const promptChips = [
    {
      label: 'What is Fairness Score?',
      query: 'What is the Fairness Score and how is it scored from 0 to 100?',
    },
    {
      label: 'How is shortfall calculated?',
      query: 'How is the shortfall calculated using the deterministic rate engine?',
    },
    {
      label: 'Are surge/incentives included?',
      query: 'Are peak rain surge bonuses or customer tips included in the rate card audit?',
    },
    {
      label: 'Can you give legal advice?',
      query: 'Can you give legal advice or file legal lawsuits on my behalf?',
    },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    // AI Response matching engine
    setTimeout(() => {
      const lower = text.toLowerCase();
      let botResponse = '';

      if (lower.includes('fairness score')) {
        botResponse = `The **Fairness Score (0–100)** measures contract adherence for a given batch of trips.

**Formula:**
\`Fairness Score = 100 - (Total Shortfall / Total Expected) × 100\`

• **90 – 100 (Emerald):** Full compliance. Payouts meet or exceed contractual tariffs.
• **75 – 89 (Amber):** Moderate gap. Minor rate leakage or uncredited wait times detected.
• **Below 75 (Crimson):** Significant underpayment alert. Recommended to copy evidence and submit an inquiry to partner support.`;
      } else if (lower.includes('shortfall') || lower.includes('calculated') || lower.includes('formula')) {
        botResponse = `PayCheck Gig uses a **deterministic rate engine** with zero guesswork:

For each completed trip:
1. **Expected Fare** = Base Fare + (Rate per Km × Distance in Km) + (Rate per Min × Duration in Min)
2. **Shortfall** = Max(0, Expected Fare - Paid Amount)
3. **Underpaid Flag** = Triggered if Shortfall ≥ Platform Flag Threshold (₹5 for Food/Bike, ₹10-₹15 for Cab/Truck)
4. **Fuel Expense** = (Distance in Km / Mileage) × Fuel Price (₹/L)
5. **Net Take-Home** = Paid Amount - Fuel Expense

Every single rupee is accounted for transparently.`;
      } else if (lower.includes('surge') || lower.includes('tip') || lower.includes('incentive')) {
        botResponse = `**Honest Transparency Note:**
Rate-card baseline calculations audit the **mandatory contractual minimums** (base pickup, odometer distance, and active trip time).

• **Surge & Peak Multipliers:** Platform surge bonuses (like monsoon rain surge or midnight multipliers) vary dynamically by secret demand heatmaps and are **not** modeled in the baseline rate card.
• **Customer Tips & Tolls:** Any customer tips or toll fees should be credited on top of the rate-card expected amount. If your gross payout is *below* even the non-surge baseline, you have solid evidence of an underpayment discrepancy.`;
      } else if (lower.includes('legal advice') || lower.includes('court') || lower.includes('lawyer')) {
        botResponse = `**Notice:** I cannot and do not provide legal advice, labor representation, or judicial guidance.

PayCheck Gig and PayBuddy AI are technical telemetry tools created to empower gig workers with **factual mathematical audits and polite draft templates**. If you need formal legal advice or representation, please reach out to registered gig worker associations (such as the Indian Federation of App-based Transport Workers — IFAT) or licensed legal professionals.`;
      } else if (lower.includes('fuel') || lower.includes('mileage') || lower.includes('petrol')) {
        botResponse = `Fuel is a gig worker's biggest operating expenditure! At current petrol rates of ₹105/L:

• **Hero Splendor / Platina (55 km/L):** ~₹1.91 per km
• **Bajaj CNG/Petrol Auto (28 km/L):** ~₹3.75 per km
• **WagonR Cab (18 km/L):** ~₹5.83 per km

You can adjust the **Fuel & Net Earnings Simulator** sliders anytime in the Audit Console to see your true net take-home per hour in real time.`;
      } else if (lower.includes('swiggy') || lower.includes('zomato') || lower.includes('uber') || lower.includes('ola')) {
        botResponse = `We support calibrated rate cards for **Swiggy, Zomato, Uber, Ola, Rapido, and Porter**:

• **Swiggy:** Base ₹20 | ₹7.0/km | ₹0.5/min
• **Zomato:** Base ₹20 | ₹7.5/km | ₹0.5/min
• **Uber:** Base ₹35 | ₹11.0/km | ₹1.2/min
• **Ola:** Base ₹30 | ₹10.5/km | ₹1.0/min
• **Rapido:** Base ₹15 | ₹5.5/km | ₹0.4/min
• **Porter:** Base ₹40 | ₹12.0/km | ₹1.0/min

You can also customize these baseline values in \`src/config.ts\` to match your city's exact agreement.`;
      } else {
        botResponse = `Thank you for your inquiry about "${text}".

PayCheck Gig provides real-time payout telemetry, client-side screenshot analysis, and formatted dispute dossiers in English & Hindi.

You can run an instant audit using any of the 4 demo scenarios in the **Audit Console**, or test your fuel impact using the simulator. Let me know if you would like me to explain any specific formula or metric!`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot_${Date.now()}`,
          sender: 'bot',
          text: botResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Botpress Embed Container (if BOTPRESS_EMBED_URL is set) */}
      {BOTPRESS_EMBED_URL && BOTPRESS_EMBED_URL.trim() !== '' && (
        <div className="telemetry-card rounded-xl overflow-hidden border border-[#1E293B] shadow-2xl mb-4">
          <div className="p-2.5 bg-[#0A0F1D] border-b border-[#1E293B] flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              <span>Live Botpress Host Integration</span>
            </span>
          </div>
          <iframe
            src={BOTPRESS_EMBED_URL}
            title="Botpress Assistant"
            className="w-full h-[450px] border-0"
          />
        </div>
      )}

      {/* Built-in Interactive PayBuddy AI Assistant */}
      <div className="telemetry-card rounded-xl overflow-hidden border border-[#1E293B] flex flex-col h-[640px]">
        {/* Assistant Header */}
        <div className="bg-[#0A0F1D] p-3.5 border-b border-[#1E293B] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wide">
                  PayBuddy AI Assistant
                </h3>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-400">Online Telemetry</span>
              </div>
              <p className="text-[11px] text-slate-400 font-sans">
                Factual Payout Guidance & Deterministic Tariff Auditor
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center space-x-1.5 text-[10px] font-mono text-slate-500 bg-[#070B14] px-2.5 py-1 rounded-lg border border-[#1E293B]">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
            <span>Worker-First AI</span>
          </div>
        </div>

        {/* Clickable Prompt Chips */}
        <div className="p-3 bg-[#070B14] border-b border-[#1E293B]/80 flex flex-wrap gap-2">
          {promptChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(chip.query)}
              className="text-xs font-mono bg-[#0E1525] hover:bg-[#141E34] text-slate-300 hover:text-sky-300 border border-[#1E293B] hover:border-sky-500/40 px-2.5 py-1 rounded-full transition-all flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3 text-sky-400" />
              <span>{chip.label}</span>
            </button>
          ))}
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-[#070B14]">
          {messages.map((m) => {
            const isBot = m.sender === 'bot';
            return (
              <div
                key={m.id}
                className={`flex items-start space-x-2.5 ${
                  isBot ? 'justify-start' : 'justify-end'
                }`}
              >
                {isBot && (
                  <div className="w-7 h-7 rounded-lg bg-sky-950/70 border border-sky-800/60 flex items-center justify-center text-sky-400 shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${
                    isBot
                      ? 'bg-[#0E1525] border border-[#1E293B] text-slate-200 font-sans'
                      : 'bg-sky-600 text-white font-sans shadow-md shadow-sky-950/50'
                  }`}
                >
                  <div className="whitespace-pre-line">{m.text}</div>
                  <div
                    className={`text-[9px] font-mono mt-1.5 ${
                      isBot ? 'text-slate-500' : 'text-sky-200'
                    }`}
                  >
                    {m.timestamp}
                  </div>
                </div>

                {!isBot && (
                  <div className="w-7 h-7 rounded-lg bg-indigo-950/70 border border-indigo-800/60 flex items-center justify-center text-indigo-300 shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-start space-x-2.5">
              <div className="w-7 h-7 rounded-lg bg-sky-950/70 border border-sky-800/60 flex items-center justify-center text-sky-400 shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-[#0E1525] border border-[#1E293B] rounded-xl p-3 text-xs text-slate-400 font-mono flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                <span>PayBuddy analyzing rate telemetry...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-[#0A0F1D] border-t border-[#1E293B]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask PayBuddy about your payout, rates, or dispute procedure..."
              className="flex-1 bg-[#070B14] border border-[#1E293B] rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 font-sans focus:outline-none focus:border-sky-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white rounded-xl transition-all shadow-md shadow-sky-950/40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Explicit Legal Disclaimer Card */}
      <div className="p-3.5 bg-[#0A0F1D] rounded-xl border border-amber-900/30 flex items-start space-x-3 text-xs">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-slate-400 leading-relaxed font-sans">
          <strong className="text-amber-300 font-mono">DISCLAIMER & TRANSPARENCY:</strong> PayBuddy AI is an
          automated assistant designed to explain how PayCheck Gig’s deterministic rate cards, OCR pipeline, and telemetry
          formulas function. PayBuddy <strong>does not provide legal advice</strong>, formal employment arbitration, or legal
          representation. For official labor dispute escalation, contact registered gig worker unions (e.g., IFAT) or certified
          legal counsel.
        </div>
      </div>
    </div>
  );
};
