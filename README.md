# 🏪 UMKM Advisor

An AI-assisted advisory engine designed for micro and small enterprises (UMKM / MSMEs). Powered by high-speed LLM inference, this platform provides contextual business analysis, financial diagnostics, and operational recommendations.

---

## ⚡ Core Capabilities

- **Automated Business Diagnostics:** Intelligent prompts tailored to analyze small business bottlenecks and operational challenges.
- **Context-Aware Strategy:** Actionable strategies formulated around Indonesian local market dynamics and operational constraints.
- **Fast Inference Pipeline:** Integrated with Groq LLM API for low-latency reasoning and responsive advisory feedback.
- **Structured Reports:** Clean markdown formatting with categorized action items and priority matrices.

---

## 🛠️ Architecture & Stack

- **Application Core:** Next.js & React 19
- **LLM Engine:** Groq SDK (`groq-sdk`)
- **Interface & Formatting:** Tailwind CSS, Lucide Icons, React Markdown
- **Language:** TypeScript

---

## ⚙️ Setup & Execution

### 1. Installation
```bash
git clone https://github.com/848ill/umkm-advisor.git
cd umkm-advisor
npm install
```

### 2. Environment Configuration
Create a `.env.local` file in the root directory:
```env
GROQ_API_KEY=your_groq_api_key_here
```

### 3. Run Development Server
```bash
npm run dev
```
