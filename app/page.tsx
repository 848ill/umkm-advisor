"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import {
  Calculator, MessageCircle, TrendingUp, Shield,
  Send, ArrowRight, Loader2, BarChart3,
  Wallet, Receipt, Bot,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type TaxResult = {
  omzet_bulanan: number;
  omzet_tahunan: number;
  biaya_bulanan: number;
  biaya_tahunan: number;
  laba_bulanan: number;
  laba_tahunan: number;
  margin: number;
  pajak_bulanan: number;
  pajak_tahunan: number;
  laba_setelah_pajak: number;
  laba_setelah_pajak_bulanan: number;
  keterangan: string;
};

const QUICK_PROMPTS = [
  "Gimana cara hitung pajak UMKM?",
  "Tips biar cashflow lancar?",
  "Kapan harus hire karyawan pertama?",
  "Cara pisahin uang pribadi dan bisnis?",
  "Strategi pricing biar untung maksimal",
  "Apa itu pembukuan sederhana?",
];

const FEATURES = [
  {
    icon: Calculator,
    title: "Kalkulator Pajak",
    desc: "Hitung PPh Final UMKM otomatis sesuai PP 55/2022. Input omzet, langsung tau kewajiban pajak.",
  },
  {
    icon: MessageCircle,
    title: "AI Advisor",
    desc: "Tanya apapun soal keuangan bisnis. Dari pembukuan sampai strategi scaling.",
  },
  {
    icon: TrendingUp,
    title: "Analisis Cashflow",
    desc: "Lihat profitabilitas bisnis lo secara instan. Margin, laba bersih, dan proyeksi.",
  },
  {
    icon: Shield,
    title: "Gratis Selamanya",
    desc: "Akses penuh ke semua fitur tanpa biaya. Dibuat untuk membantu UMKM Indonesia.",
  },
];

function formatRupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"home" | "tax" | "chat">("home");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [omzet, setOmzet] = useState("");
  const [biaya, setBiaya] = useState("");
  const [taxResult, setTaxResult] = useState<TaxResult | null>(null);
  const [taxLoading, setTaxLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || loading) return;

    const userMsg: Message = { role: "user", content: content.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!res.ok) throw new Error("API error");

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let aiContent = "";
      setMessages([...newMessages, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        aiContent += decoder.decode(value, { stream: true });
        setMessages([...newMessages, { role: "assistant", content: aiContent }]);
      }
    } catch {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Maaf, terjadi kesalahan. Coba lagi ya." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const calculateTax = async () => {
    const omzetNum = parseInt(omzet.replace(/\D/g, ""));
    const biayaNum = parseInt(biaya.replace(/\D/g, ""));
    if (!omzetNum || isNaN(omzetNum)) return;

    setTaxLoading(true);
    try {
      const res = await fetch("/api/tax", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          omzet_bulanan: omzetNum,
          biaya_bulanan: biayaNum || 0,
        }),
      });
      const data = await res.json();
      setTaxResult(data);
    } catch {
      alert("Gagal menghitung. Coba lagi.");
    } finally {
      setTaxLoading(false);
    }
  };

  const handleOmzetInput = (val: string) => {
    const num = val.replace(/\D/g, "");
    setOmzet(num ? parseInt(num).toLocaleString("id-ID") : "");
  };

  const handleBiayaInput = (val: string) => {
    const num = val.replace(/\D/g, "");
    setBiaya(num ? parseInt(num).toLocaleString("id-ID") : "");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#1a1a1a] bg-[#0a0a0a]/90 backdrop-blur-md">
              <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
                <button onClick={() => setActiveTab("home")} className="flex items-center gap-1">
                    <span
                      className="text-[20px] tracking-tight"
                      style={{
                        background: "linear-gradient(110deg, #f0f0f0 20%, #10b981 50%, #f0f0f0 80%)",
                        backgroundSize: "200% 100%",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        animation: "shimmer 3s linear infinite",
                        fontFamily: "var(--font-instrument)",
                        fontStyle: "italic",
                      }}
                    >
                      Cuan AI
                    </span>
                  </button>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab("tax")}
              className={`flex items-center gap-1.5 text-[13px] px-3 py-1.5 rounded-lg transition-all ${
                activeTab === "tax"
                  ? "bg-[#10b981]/15 text-[#10b981]"
                  : "text-[#888] hover:text-[#ccc]"
              }`}
            >
              <Calculator className="w-3.5 h-3.5" /> Pajak
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex items-center gap-1.5 text-[13px] px-3 py-1.5 rounded-lg transition-all ${
                activeTab === "chat"
                  ? "bg-[#10b981]/15 text-[#10b981]"
                  : "text-[#888] hover:text-[#ccc]"
              }`}
            >
              <Bot className="w-3.5 h-3.5" /> Advisor
            </button>
          </div>
        </div>
      </nav>

      {/* HOME */}
      {activeTab === "home" && (
        <div className="pt-20">
          <section className="relative px-6 py-20 max-w-5xl mx-auto overflow-hidden">
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute top-10 left-0 w-[500px] h-[500px] bg-[#10b981]/10 rounded-full blur-[140px] animate-pulse" />
              <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[#10b981]/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />
            </div>
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 text-[12px] text-[#888] border border-[#222] px-3 py-1.5 rounded-full mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
                Gratis untuk semua UMKM Indonesia
              </div>
              <h1 className="font-serif text-[clamp(36px,6vw,64px)] leading-[1.05] tracking-tight text-[#f0f0f0] mb-5">
                Penasihat keuangan<br />
                <em className="italic text-[#10b981]">yang ngerti UMKM.</em>
              </h1>
              <p className="text-[16px] text-[#888] leading-relaxed max-w-lg mb-8">
                Hitung pajak, analisis cashflow, dan tanya apapun soal keuangan bisnis lo. Ditenagai AI, dirancang khusus untuk UMKM Indonesia.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setActiveTab("chat")}
                  className="inline-flex items-center gap-2 bg-[#10b981] hover:bg-[#059669] text-[#0a0a0a] px-6 py-3 rounded-xl text-[14px] font-semibold transition-all hover:scale-[1.02]"
                >
                  Mulai konsultasi <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveTab("tax")}
                  className="inline-flex items-center gap-2 bg-[#161616] border border-[#222] hover:border-[#333] text-[#ccc] px-6 py-3 rounded-xl text-[14px] transition-all"
                >
                  Hitung pajak <Calculator className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          <section className="px-6 py-16 border-t border-[#1a1a1a]">
            <div className="max-w-5xl mx-auto">
              <p className="text-[11px] uppercase tracking-[0.15em] text-[#444] mb-3">Fitur</p>
              <h2 className="font-serif text-[32px] text-[#f0f0f0] tracking-tight mb-10">Semua yang UMKM butuhkan</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FEATURES.map((f) => (
                  <div key={f.title} className="bg-[#111] border border-[#1e1e1e] hover:border-[#10b981]/30 rounded-2xl p-6 flex gap-4 transition-all duration-300 group">
                    <f.icon className="w-5 h-5 text-[#10b981] shrink-0 mt-0.5 group-hover:drop-shadow-[0_0_8px_rgba(16,185,129,0.8)] transition-all duration-300" />
                    <div>
                      <h3 className="text-[15px] font-medium text-[#e0e0e0] mb-1.5">{f.title}</h3>
                      <p className="text-[13px] text-[#666] leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="px-6 py-16 border-t border-[#1a1a1a]">
            <div className="max-w-5xl mx-auto">
              <p className="text-[11px] uppercase tracking-[0.15em] text-[#444] mb-3">Coba tanya</p>
              <h2 className="font-serif text-[32px] text-[#f0f0f0] tracking-tight mb-10">Pertanyaan populer</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    onClick={() => { setActiveTab("chat"); setTimeout(() => sendMessage(q), 100); }}
                    className="bg-[#111] border border-[#1e1e1e] hover:border-[#10b981]/30 rounded-xl p-4 text-left text-[14px] text-[#888] hover:text-[#ccc] transition-all group"
                  >
                    <span className="text-[#10b981] mr-2">→</span>{q}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <footer className="border-t border-[#1a1a1a] py-8 px-6">
                <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[12px] text-[#444]">
                  <span
                    className="text-[16px] font-bold tracking-tight"
                    style={{
                      background: "linear-gradient(110deg, #f0f0f0 20%, #10b981 50%, #f0f0f0 80%)",
                      backgroundSize: "200% 100%",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                      animation: "shimmer 3s linear infinite",
                      fontFamily: "var(--font-instrument)",
                      fontStyle: "italic",
                    }}
                  >
                    Cuan AI
                  </span>
                  <span>Bukan pengganti konsultan keuangan profesional</span>
                  <span>Built by NH</span>
                </div>
              </footer>
        </div>
      )}

      {/* TAX CALCULATOR */}
      {activeTab === "tax" && (
        <div className="pt-20 px-6 pb-16">
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <p className="text-[11px] uppercase tracking-[0.15em] text-[#444] mb-2">Kalkulator</p>
              <h2 className="font-serif text-[32px] text-[#f0f0f0] tracking-tight">Hitung Pajak UMKM</h2>
              <p className="text-[14px] text-[#666] mt-2">PPh Final 0.5% sesuai PP 55/2022</p>
            </div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-[12px] text-[#888] uppercase tracking-[0.08em] mb-1.5 block">Omzet per bulan (Rp)</label>
                <div className="relative">
                  <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
                  <input
                    type="text"
                    value={omzet}
                    onChange={(e) => handleOmzetInput(e.target.value)}
                    placeholder="Contoh: 50.000.000"
                    className="w-full bg-[#111] border border-[#222] hover:border-[#333] focus:border-[#10b981] rounded-xl pl-11 pr-4 py-3.5 text-[15px] text-[#f0f0f0] outline-none transition-colors placeholder-[#444]"
                  />
                </div>
              </div>
              <div>
                <label className="text-[12px] text-[#888] uppercase tracking-[0.08em] mb-1.5 block">Biaya operasional per bulan (Rp)</label>
                <div className="relative">
                  <Receipt className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
                  <input
                    type="text"
                    value={biaya}
                    onChange={(e) => handleBiayaInput(e.target.value)}
                    placeholder="Contoh: 30.000.000"
                    className="w-full bg-[#111] border border-[#222] hover:border-[#333] focus:border-[#10b981] rounded-xl pl-11 pr-4 py-3.5 text-[15px] text-[#f0f0f0] outline-none transition-colors placeholder-[#444]"
                  />
                </div>
              </div>
              <button
                onClick={calculateTax}
                disabled={taxLoading || !omzet}
                className="w-full bg-[#10b981] hover:bg-[#059669] disabled:bg-[#333] disabled:text-[#666] text-[#0a0a0a] py-3.5 rounded-xl text-[14px] font-semibold transition-all flex items-center justify-center gap-2"
              >
                {taxLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calculator className="w-4 h-4" />}
                Hitung Sekarang
              </button>
            </div>

            {taxResult && (
              <div className="space-y-4">
                <div className="bg-[#10b981]/10 border border-[#10b981]/20 rounded-xl p-4">
                  <p className="text-[13px] text-[#10b981] font-medium">{taxResult.keterangan}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Omzet/Tahun", value: formatRupiah(taxResult.omzet_tahunan), color: "text-[#f0f0f0]" },
                    { label: "Biaya/Tahun", value: formatRupiah(taxResult.biaya_tahunan), color: "text-[#f0f0f0]" },
                    { label: "Laba Kotor/Bulan", value: formatRupiah(taxResult.laba_bulanan), color: "text-[#10b981]" },
                    { label: "Margin", value: `${taxResult.margin}%`, color: "text-[#f0f0f0]" },
                  ].map((s) => (
                    <div key={s.label} className="bg-[#111] border border-[#1e1e1e] rounded-xl p-4">
                      <p className="text-[11px] text-[#555] uppercase tracking-[0.08em] mb-1">{s.label}</p>
                      <p className={`text-[18px] font-semibold ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-[#111] border border-[#1e1e1e] rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart3 className="w-4 h-4 text-[#10b981]" />
                    <p className="text-[13px] font-medium text-[#ccc]">Ringkasan Pajak & Laba</p>
                  </div>
                  <div className="space-y-3">
                    {[
                      { label: "PPh Final/bulan", value: formatRupiah(taxResult.pajak_bulanan), color: "text-[#f0f0f0]" },
                      { label: "PPh Final/tahun", value: formatRupiah(taxResult.pajak_tahunan), color: "text-[#f0f0f0]" },
                    ].map((row) => (
                      <div key={row.label} className="flex justify-between text-[14px]">
                        <span className="text-[#888]">{row.label}</span>
                        <span className={`${row.color} font-medium`}>{row.value}</span>
                      </div>
                    ))}
                    <div className="border-t border-[#222] pt-3 space-y-3">
                      {[
                        { label: "Laba bersih/bulan", value: formatRupiah(taxResult.laba_setelah_pajak_bulanan) },
                        { label: "Laba bersih/tahun", value: formatRupiah(taxResult.laba_setelah_pajak) },
                      ].map((row) => (
                        <div key={row.label} className="flex justify-between text-[14px]">
                          <span className="text-[#888]">{row.label}</span>
                          <span className="text-[#10b981] font-semibold">{row.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setActiveTab("chat");
                    setTimeout(() => {
                      sendMessage(`Omzet bisnis saya ${formatRupiah(taxResult.omzet_bulanan)}/bulan dengan biaya operasional ${formatRupiah(taxResult.biaya_bulanan)}/bulan. Margin saya ${taxResult.margin}%. Kasih analisis dan saran untuk meningkatkan profitabilitas bisnis saya.`);
                    }, 100);
                  }}
                  className="w-full bg-[#161616] border border-[#222] hover:border-[#10b981]/30 text-[#ccc] hover:text-[#10b981] py-3.5 rounded-xl text-[14px] transition-all flex items-center justify-center gap-2"
                >
                  <Bot className="w-4 h-4" /> Minta saran AI berdasarkan data ini
                </button>
                <p className="text-[11px] text-[#444] text-center">
                  Perhitungan berdasarkan PP 55/2022. Bukan pengganti konsultasi pajak profesional.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI CHAT */}
      {activeTab === "chat" && (
        <div className="pt-14 flex flex-col h-screen">
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="max-w-2xl mx-auto">
              {messages.length === 0 && (
                <div className="text-center py-16">
                  <div className="w-14 h-14 rounded-2xl bg-[#10b981]/15 flex items-center justify-center mx-auto mb-4">
                    <Bot className="w-7 h-7 text-[#10b981]" />
                  </div>
                  <h3 className="font-serif text-[22px] text-[#f0f0f0] mb-2">Halo! Saya Cuan AI</h3>
                  <p className="text-[14px] text-[#666] max-w-sm mx-auto mb-8">
                    Penasihat keuangan AI untuk UMKM Indonesia. Tanya apa aja soal bisnis lo.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-md mx-auto">
                    {QUICK_PROMPTS.slice(0, 4).map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="bg-[#111] border border-[#1e1e1e] hover:border-[#10b981]/30 rounded-xl px-3 py-2.5 text-[13px] text-[#888] hover:text-[#ccc] text-left transition-all"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={`mb-4 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#10b981] text-[#0a0a0a] font-medium"
                        : "bg-[#161616] border border-[#222] text-[#ccc]"
                    }`}
                  >
                    {msg.role === "user" ? (
                      msg.content
                    ) : msg.content ? (
                      <div className="prose prose-invert prose-sm max-w-none
                        prose-p:my-1 prose-p:leading-relaxed
                        prose-ul:my-2 prose-ul:pl-4
                        prose-ol:my-2 prose-ol:pl-4
                        prose-li:my-0.5
                        prose-strong:text-[#10b981] prose-strong:font-semibold
                        prose-headings:text-[#f0f0f0] prose-headings:font-semibold prose-headings:mt-3 prose-headings:mb-1
                        prose-code:bg-[#222] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-[#10b981]">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-[#666]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span className="text-[13px]">Thinking...</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          </div>

          <div className="border-t border-[#1a1a1a] bg-[#0a0a0a] px-4 py-3">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  placeholder="Tanya soal keuangan bisnis lo..."
                  rows={1}
                  className="flex-1 bg-[#111] border border-[#222] focus:border-[#10b981] rounded-xl px-4 py-3 text-[14px] text-[#f0f0f0] outline-none resize-none placeholder-[#444] transition-colors"
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={loading || !input.trim()}
                  className="bg-[#10b981] hover:bg-[#059669] disabled:bg-[#333] text-[#0a0a0a] p-3 rounded-xl transition-all shrink-0"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[#333] text-center mt-2">
                Cuan AI bisa salah. Selalu konsultasikan dengan profesional untuk keputusan penting.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}