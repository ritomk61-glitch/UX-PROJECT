import { useState } from "react";

// ─── CONFIG ───────────────────────────────────────────────────────
const TOPICS = [
  { name: "Any Tech",    tag: "any",        icon: "💻" },
  { name: "JavaScript",  tag: "javascript", icon: "⚡" },
  { name: "Linux",       tag: "linux",      icon: "🐧" },
  { name: "Networking",  tag: "network",    icon: "🌐" },
  { name: "Hardware",    tag: "hardware",   icon: "🖥️" },
  { name: "Software",    tag: "software",   icon: "📦" },
  { name: "Security",    tag: "security",   icon: "🔐" },
  { name: "Database",    tag: "database",   icon: "🗄️" },
];

const DIFFS = [
  { key: "easy",   label: "🟢 Easy",   color: "#16a34a", bg: "#f0fdf4", border: "#22c55e" },
  { key: "medium", label: "🟡 Medium", color: "#d97706", bg: "#fffbeb", border: "#f59e0b" },
  { key: "hard",   label: "🔴 Hard",   color: "#dc2626", bg: "#fef2f2", border: "#ef4444" },
];

const COUNTS = [5, 10, 15, 20];
const LABELS = ["A", "B", "C", "D"];

// ─── HELPERS ──────────────────────────────────────────────────────
function decode(str) {
  const el = document.createElement("textarea");
  el.innerHTML = str;
  return el.value;
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ─── TOPIC KEYWORD MAP ────────────────────────────────────────────
// Each topic has primary keywords (question text) + answer keywords
// A question matches if ANY keyword appears in question OR any answer option
const TOPIC_KEYWORDS = {
  javascript: [
    "javascript","js ","ecmascript","node.js","nodejs","typescript","jquery",
    "react","angular","vue","npm","webpack","babel","dom ","browser","ajax",
    "json","promise","async","await","closure","prototype","es6","es2015",
    "arrow function","let ","const ","var ","hoisting","scope","event loop",
    "callback","module","import","export","html5","css3","front-end","frontend",
  ],
  linux: [
    "linux","unix","ubuntu","debian","fedora","centos","bash","shell","kernel",
    "gnu ","terminal","command line","chmod","chown","sudo","root user","daemon",
    "cron","grep","awk","sed","pipe","stdin","stdout","stderr","filesystem",
    "ext4","mount","partition","process id","pid ","systemd","init ","rpm","apt",
    "yum","tar ","gzip","ssh ","scp ","rsync","inode","symlink","hard link",
  ],
  network: [
    "tcp","udp","ip address","ipv4","ipv6","http","https","ftp","smtp","pop3",
    "imap","dns ","dhcp","osi model","osi layer","router","switch","hub ","mac address",
    "subnet","gateway","firewall","nat ","vpn ","proxy","bandwidth","latency",
    "packet","protocol","ethernet","wi-fi","wireless","bluetooth","port number",
    "socket","ssl ","tls ","handshake","icmp","arp ","rip ","ospf","bgp",
    "network","internet","intranet","lan ","wan ","topology",
  ],
  hardware: [
    "cpu","central processing unit","gpu","graphics card","ram ","random access memory",
    "rom ","hard drive","hdd ","ssd ","solid state","motherboard","bios","uefi",
    "processor","clock speed","ghz","cache memory","l1 cache","l2 cache","l3 cache",
    "transistor","integrated circuit","register","alu ","arithmetic","fetch cycle",
    "instruction set","overclocking","heat sink","power supply","psu ","usb ","pci",
    "agp ","ddr ","dimm ","simm ","monitor","keyboard","mouse","printer","scanner",
    "peripheral","input device","output device","storage device","optical drive",
  ],
  software: [
    "algorithm","data structure","big o","time complexity","space complexity",
    "sorting","binary search","linked list","stack ","queue ","tree ","graph ","hash",
    "recursion","iteration","compiler","interpreter","ide ","debugging","version control",
    "git ","agile","scrum","waterfall","sdlc","software development","oop","object oriented",
    "class ","inheritance","polymorphism","encapsulation","abstraction","design pattern",
    "mvc ","api ","rest ","open source","software engineering","unit test","integration",
    "programming language","python","java ","c++ ","c# ","ruby","php ","swift","kotlin",
  ],
  security: [
    "encryption","decryption","cipher","aes ","rsa ","des ","cryptography","hash function",
    "md5","sha ","ssl ","tls ","https","certificate","firewall","intrusion","malware",
    "virus","trojan","ransomware","spyware","adware","phishing","social engineering",
    "brute force","sql injection","xss ","cross-site","ddos","denial of service",
    "authentication","authorization","password","two-factor","2fa ","vpn ","proxy",
    "penetration test","vulnerability","exploit","patch","security","cyber","hacker",
    "white hat","black hat","zero day","payload","backdoor","keylogger",
  ],
  database: [
    "sql ","mysql","postgresql","oracle","sqlite","database","nosql","mongodb",
    "redis","cassandra","query","select ","insert ","update ","delete ","where ",
    "join ","inner join","outer join","primary key","foreign key","index ","schema",
    "table ","record ","column ","row ","normalization","1nf","2nf","3nf","bcnf",
    "acid ","transaction","commit","rollback","stored procedure","trigger ","view ",
    "relational","entity","attribute","tuple","relation","data model","er diagram",
    "crud ","aggregate","group by","order by","having ","subquery","union ","intersect",
  ],
};

// Score a question against a topic — checks question text + all answer options
function scoreQuestion(q, topicTag) {
  const keywords = TOPIC_KEYWORDS[topicTag];
  if (!keywords) return 0;

  // Build full text: question + all answers combined
  const allText = [
    q.question,
    ...q.options.map((o) => o.text),
  ].join(" ").toLowerCase();

  let score = 0;
  for (const kw of keywords) {
    if (allText.includes(kw)) score++;
  }
  return score;
}

function filterByTopic(questions, topic) {
  if (topic.tag === "any") return questions;

  // Score every question
  const scored = questions.map((q) => ({
    q,
    score: scoreQuestion(q, topic.tag),
  }));

  // Keep questions with score > 0, sorted best-match first
  const matched = scored
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.q);

  return matched;
}

// ─── FETCH ────────────────────────────────────────────────────────
async function fetchQuestions({ count, diff, topic }) {
  // Fetch extra so after filtering we still have enough
  const fetchAmount = topic.tag === "any" ? count : 50;
  const url = `https://opentdb.com/api.php?amount=${fetchAmount}&category=18&difficulty=${diff}&type=multiple&encode=url3986`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status);
  const data = await res.json();
  if (data.response_code !== 0)
    throw new Error(
      data.response_code === 5
        ? "OpenTDB rate limit hit — please wait 5 seconds and try again."
        : "OpenTDB error code " + data.response_code
    );

  const parsed = data.results.map((q) => ({
    question: decode(decodeURIComponent(q.question)),
    difficulty: q.difficulty,
    options: shuffle([
      { text: decode(decodeURIComponent(q.correct_answer)), isCorrect: true },
      ...q.incorrect_answers.map((a) => ({
        text: decode(decodeURIComponent(a)),
        isCorrect: false,
      })),
    ]),
  }));

  const filtered = filterByTopic(parsed, topic);
  // Fallback: if not enough filtered results, use all fetched
  const final = filtered.length >= count ? filtered : parsed;
  return final.slice(0, count);
}

// ─── GLOBAL STYLES ────────────────────────────────────────────────
const G = `
  @keyframes spin { to { transform: rotate(360deg) } }
  .tq-wrap { font-family: system-ui, sans-serif; background: #f1f5f9; min-height: 100vh; padding: 24px 16px; }
  .tq-card { background: #fff; border-radius: 20px; padding: 36px 32px; max-width: 680px; margin: 0 auto; box-shadow: 0 4px 32px rgba(0,0,0,0.09); }
  .tq-spinner { width: 52px; height: 52px; border: 5px solid #e0e7ff; border-top-color: #6366f1; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 22px; }
  .tq-opt:hover:not(:disabled) { border-color: #6366f1 !important; background: #f5f5ff !important; transform: translateX(3px); }
  .tq-next:hover { background: #6366f1 !important; color: #fff !important; }
  .tq-start:hover { background: #4f46e5 !important; transform: translateY(-1px); }
  .tq-retry:hover { background: #4f46e5 !important; transform: translateY(-1px); }
  .tq-back:hover { border-color: #6366f1 !important; color: #6366f1 !important; }
  .tq-rev:hover { border-color: #6366f1 !important; color: #6366f1 !important; }
  .tq-revlist::-webkit-scrollbar { width: 4px; }
  .tq-revlist::-webkit-scrollbar-thumb { background: #ddd; border-radius: 99px; }
`;

const s = {
  label:    { fontSize: 12, fontWeight: 800, letterSpacing: 3, color: "#999", textTransform: "uppercase", marginBottom: 12 },
  startBtn: { width: "100%", padding: 18, borderRadius: 16, border: "none", background: "#6366f1", color: "#fff", fontSize: 17, fontWeight: 800, cursor: "pointer", transition: "all 0.2s" },
  nextBtn:  { width: "100%", padding: 16, borderRadius: 14, border: "2px solid #6366f1", background: "#eef2ff", color: "#6366f1", fontWeight: 800, fontSize: 15, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", transition: "all 0.2s" },
  retryBtn: { width: "100%", padding: 17, borderRadius: 16, border: "none", background: "#6366f1", color: "#fff", fontSize: 16, fontWeight: 800, cursor: "pointer", marginBottom: 12, transition: "all 0.2s" },
  backBtn:  { width: "100%", padding: 15, borderRadius: 16, border: "2px solid #e5e7eb", background: "#fafafa", color: "#666", fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "all 0.2s" },
};

// ─── SETUP ────────────────────────────────────────────────────────
function SetupScreen({ onStart }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [diff,  setDiff]  = useState("medium");
  const [count, setCount] = useState(10);

  return (
    <div className="tq-wrap">
      <style>{G}</style>
      <div className="tq-card">
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "#1e1b4b", textAlign: "center", marginBottom: 6 }}>
          TechQuiz Pro
        </h1>
        <p style={{ textAlign: "center", color: "#64748b", fontSize: 15, marginBottom: 32 }}>
          CS skills practice — Free &amp; No login needed
        </p>

        <p style={s.label}>01 — Choose Topic</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 28 }}>
          {TOPICS.map((t) => {
            const active = topic.tag === t.tag;
            return (
              <button key={t.tag} onClick={() => setTopic(t)} style={{
                border: `2px solid ${active ? "#6366f1" : "#e5e7eb"}`,
                background: active ? "#eef2ff" : "#fafafa",
                borderRadius: 14, padding: "14px 8px", cursor: "pointer",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                boxShadow: active ? "0 0 0 3px rgba(99,102,241,0.15)" : "none",
                transition: "all 0.15s",
              }}>
                <span style={{ fontSize: 26 }}>{t.icon}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: active ? "#6366f1" : "#555" }}>
                  {t.name}
                </span>
              </button>
            );
          })}
        </div>

        <p style={s.label}>02 — Difficulty</p>
        <div style={{ display: "flex", gap: 10, marginBottom: 28 }}>
          {DIFFS.map((d) => {
            const active = diff === d.key;
            return (
              <button key={d.key} onClick={() => setDiff(d.key)} style={{
                flex: 1, padding: 14, borderRadius: 12,
                border: `2px solid ${active ? d.border : "#e5e7eb"}`,
                background: active ? d.bg : "#fafafa",
                color: active ? d.color : "#555",
                fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "all 0.15s",
              }}>
                {d.label}
              </button>
            );
          })}
        </div>

        <p style={s.label}>03 — Number of Questions</p>
        <div style={{ display: "flex", gap: 10, marginBottom: 28 }}>
          {COUNTS.map((n) => {
            const active = count === n;
            return (
              <button key={n} onClick={() => setCount(n)} style={{
                flex: 1, padding: 14, borderRadius: 12,
                border: `2px solid ${active ? "#6366f1" : "#e5e7eb"}`,
                background: active ? "#eef2ff" : "#fafafa",
                color: active ? "#6366f1" : "#333",
                fontWeight: 800, fontSize: 18, cursor: "pointer", transition: "all 0.15s",
              }}>
                {n}
              </button>
            );
          })}
        </div>

        <div style={{ background: "#f8faff", border: "1.5px solid #e0e7ff", borderRadius: 12, padding: "14px 16px", marginBottom: 24, fontSize: 13, color: "#555", lineHeight: 1.7 }}>
          ℹ️ Questions are from <strong>OpenTDB "Science: Computers"</strong>. Selecting a topic filters questions by keywords to match your subject.
        </div>

        <button className="tq-start" onClick={() => onStart({ topic, diff, count })} style={s.startBtn}>
          Start Quiz →
        </button>
      </div>
    </div>
  );
}

// ─── LOADING ──────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="tq-wrap">
      <style>{G}</style>
      <div className="tq-card" style={{ textAlign: "center", padding: "70px 32px" }}>
        <div className="tq-spinner" />
        <p style={{ fontSize: 18, fontWeight: 700, color: "#6366f1", letterSpacing: 1 }}>Loading questions…</p>
        <p style={{ color: "#94a3b8", fontSize: 13, marginTop: 8 }}>Fetching from OpenTDB</p>
      </div>
    </div>
  );
}

// ─── ERROR ────────────────────────────────────────────────────────
function ErrorScreen({ message, onRetry }) {
  return (
    <div className="tq-wrap">
      <style>{G}</style>
      <div className="tq-card" style={{ textAlign: "center", padding: "50px 32px" }}>
        <div style={{ fontSize: 54, marginBottom: 16 }}>😵</div>
        <p style={{ fontSize: 22, fontWeight: 800, color: "#dc2626", marginBottom: 10 }}>Could not load questions</p>
        <p style={{ color: "#64748b", fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>{message}</p>
        <button className="tq-start" onClick={onRetry} style={s.startBtn}>Try Again</button>
      </div>
    </div>
  );
}

// ─── QUIZ ─────────────────────────────────────────────────────────
function QuizScreen({ questions, topic, onDone }) {
  const [idx,     setIdx]     = useState(0);
  const [score,   setScore]   = useState(0);
  const [picked,  setPicked]  = useState(null);
  const [history, setHistory] = useState([]);

  const q     = questions[idx];
  const total = questions.length;

  if (!q) return null;

  const handlePick = (i) => {
    if (picked !== null) return;
    const isRight = q.options[i].isCorrect;
    setPicked(i);
    if (isRight) setScore((sc) => sc + 1);
    setHistory((h) => [...h, { question: q.question, options: q.options, pickedIdx: i, isRight }]);
  };

  const handleNext = () => {
    if (idx + 1 < total) { setIdx((i) => i + 1); setPicked(null); }
    else onDone({ finalScore: score, total, history });
  };

  const curDiff = DIFFS.find((d) => d.key === q.difficulty) || DIFFS[1];
  const pct = Math.round((idx / total) * 100);

  return (
    <div className="tq-wrap">
      <style>{G}</style>
      <div className="tq-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 15, color: "#64748b", fontWeight: 600 }}>
            Question <strong style={{ color: "#1e1b4b" }}>{idx + 1}</strong> / {total}
          </span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ background: curDiff.bg, color: curDiff.color, borderRadius: 99, padding: "4px 12px", fontSize: 12, fontWeight: 700 }}>
              {q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1)}
            </span>
            <span style={{ background: "#eef2ff", color: "#6366f1", borderRadius: 99, padding: "5px 16px", fontSize: 13, fontWeight: 800 }}>
              Score: {score}
            </span>
          </div>
        </div>

        <div style={{ background: "#f1f5f9", borderRadius: 99, height: 10, marginBottom: 24, overflow: "hidden" }}>
          <div style={{ height: 10, width: pct + "%", borderRadius: 99, background: "#6366f1", transition: "width 0.4s ease" }} />
        </div>

        <div style={{ background: "#f8faff", border: "2px solid #e0e7ff", borderRadius: 16, padding: 24, marginBottom: 20 }}>
          <span style={{ display: "inline-block", background: "#eef2ff", color: "#6366f1", borderRadius: 99, padding: "5px 14px", fontSize: 12, fontWeight: 700, marginBottom: 14 }}>
            {topic.name} {topic.icon}
          </span>
          <p style={{ fontSize: 20, fontWeight: 700, color: "#1e1b4b", lineHeight: 1.6 }}>{q.question}</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 18 }}>
          {q.options.map((opt, i) => {
            let borderColor = "#e5e7eb", bg = "#fafafa";
            if (picked !== null) {
              if (opt.isCorrect)     { borderColor = "#22c55e"; bg = "#f0fdf4"; }
              else if (i === picked) { borderColor = "#ef4444"; bg = "#fef2f2"; }
            }
            return (
              <button key={i} className="tq-opt" onClick={() => handlePick(i)} disabled={picked !== null} style={{
                display: "flex", alignItems: "center", gap: 14,
                border: `2px solid ${borderColor}`, borderRadius: 14,
                padding: "16px 18px", background: bg,
                cursor: picked !== null ? "default" : "pointer",
                textAlign: "left", width: "100%", transition: "all 0.15s",
              }}>
                <span style={{
                  width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                  background: opt.isCorrect && picked !== null ? "#22c55e" : i === picked && picked !== null ? "#ef4444" : "#efefef",
                  border: `2px solid ${opt.isCorrect && picked !== null ? "#22c55e" : i === picked && picked !== null ? "#ef4444" : "#ddd"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 900, fontSize: 14,
                  color: (opt.isCorrect || i === picked) && picked !== null ? "#fff" : "#666",
                }}>
                  {LABELS[i]}
                </span>
                <span style={{
                  fontSize: 16, lineHeight: 1.5,
                  fontWeight: opt.isCorrect && picked !== null ? 700 : 500,
                  color: opt.isCorrect && picked !== null ? "#15803d" : i === picked && picked !== null ? "#dc2626" : "#222",
                }}>
                  {opt.text}
                </span>
                {picked !== null && opt.isCorrect && <span style={{ marginLeft: "auto", fontSize: 20 }}>✓</span>}
                {picked !== null && i === picked && !opt.isCorrect && <span style={{ marginLeft: "auto", fontSize: 20 }}>✗</span>}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div style={{
            borderRadius: 14, padding: "16px 18px", marginBottom: 16, fontSize: 15, fontWeight: 700, lineHeight: 1.5,
            background: q.options[picked]?.isCorrect ? "#f0fdf4" : "#fef2f2",
            color:      q.options[picked]?.isCorrect ? "#16a34a" : "#dc2626",
            border:     `2px solid ${q.options[picked]?.isCorrect ? "#bbf7d0" : "#fecaca"}`,
          }}>
            {q.options[picked]?.isCorrect
              ? "✅ Correct! Well done."
              : <>❌ Wrong! Correct answer: <strong>{q.options.find((o) => o.isCorrect)?.text}</strong></>
            }
          </div>
        )}

        {picked !== null && (
          <button className="tq-next" onClick={handleNext} style={s.nextBtn}>
            {idx + 1 < total ? "Next Question →" : "See Results →"}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── RESULT ───────────────────────────────────────────────────────
function ResultScreen({ score, total, history, topic, onRetry, onBack }) {
  const [showReview, setShowReview] = useState(false);
  const pct   = Math.round((score / total) * 100);
  const wrong = total - score;

  const badge =
    pct >= 90 ? { title: "🏆 Outstanding!",  sub: "You're interview-ready!" } :
    pct >= 70 ? { title: "🎯 Great Job!",     sub: "A little more practice and you're set." } :
    pct >= 50 ? { title: "💪 Not Bad!",       sub: "Keep going — you'll get there." } :
                { title: "📚 Keep Studying!", sub: "Practice makes perfect!" };

  return (
    <div className="tq-wrap">
      <style>{G}</style>
      <div className="tq-card">
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 140, height: 140, borderRadius: "50%", background: "#6366f1", padding: 5, marginBottom: 14 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 44, fontWeight: 900, color: "#6366f1" }}>{score}</span>
              <span style={{ fontSize: 14, color: "#94a3b8" }}>/ {total}</span>
            </div>
          </div>
          <p style={{ fontSize: 26, fontWeight: 900, color: "#1e1b4b", marginBottom: 6 }}>{badge.title}</p>
          <p style={{ fontSize: 15, color: "#64748b" }}>{badge.sub}</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { val: score,     lbl: "Correct", color: "#16a34a", bg: "#f0fdf4" },
            { val: wrong,     lbl: "Wrong",   color: "#dc2626", bg: "#fef2f2" },
            { val: pct + "%", lbl: "Score",   color: "#6366f1", bg: "#eef2ff" },
          ].map((st) => (
            <div key={st.lbl} style={{ background: st.bg, borderRadius: 14, padding: 18, textAlign: "center" }}>
              <div style={{ fontSize: 30, fontWeight: 900, color: st.color, marginBottom: 6 }}>{st.val}</div>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: "#94a3b8", textTransform: "uppercase" }}>{st.lbl}</div>
            </div>
          ))}
        </div>

        <button className="tq-rev" onClick={() => setShowReview((r) => !r)} style={{
          width: "100%", padding: 14, borderRadius: 12, border: "2px solid #e5e7eb",
          background: "#fafafa", color: "#555", fontWeight: 700, fontSize: 14, cursor: "pointer", marginBottom: 14, transition: "all 0.15s",
        }}>
          {showReview ? "▲ Hide Review" : "▼ Review All Answers"}
        </button>

        {showReview && (
          <div className="tq-revlist" style={{ maxHeight: "45vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: 12, marginBottom: 20, paddingRight: 4 }}>
            {history.map((h, qi) => (
              <div key={qi} style={{ borderRadius: 14, padding: 16, background: h.isRight ? "#f0fdf4" : "#fef2f2", border: `1.5px solid ${h.isRight ? "#bbf7d0" : "#fecaca"}` }}>
                <p style={{ fontSize: 15, fontWeight: 700, color: "#1e1b4b", marginBottom: 12, lineHeight: 1.5 }}>
                  Q{qi + 1}. {h.question}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {h.options.map((opt, oi) => {
                    const isCorrect   = opt.isCorrect;
                    const isPickWrong = oi === h.pickedIdx && !opt.isCorrect;
                    return (
                      <div key={oi} style={{
                        display: "flex", alignItems: "center", gap: 10,
                        padding: "8px 12px", borderRadius: 9, fontSize: 13,
                        background: isCorrect ? "#dcfce7" : isPickWrong ? "#fee2e2" : "transparent",
                        color: isCorrect ? "#16a34a" : isPickWrong ? "#dc2626" : "#94a3b8",
                        fontWeight: isCorrect ? 700 : 400,
                      }}>
                        <span style={{ width: 22, height: 22, borderRadius: 5, background: "rgba(0,0,0,0.07)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 10, flexShrink: 0 }}>
                          {LABELS[oi]}
                        </span>
                        <span>{opt.text}</span>
                        {isCorrect   && <span style={{ marginLeft: "auto" }}>✅</span>}
                        {isPickWrong && <span style={{ marginLeft: "auto" }}>❌</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <button className="tq-retry" onClick={onRetry} style={s.retryBtn}>Try Again 🔁</button>
        <button className="tq-back"  onClick={onBack}  style={s.backBtn}>← Change Settings</button>

        <p style={{ textAlign: "center", color: "#cbd5e1", fontSize: 11, marginTop: 18 }}>
          Questions by{" "}
          <a href="https://opentdb.com" target="_blank" rel="noreferrer" style={{ color: "#94a3b8" }}>
            Open Trivia DB
          </a>
        </p>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────
export default function App() {
  const [screen,    setScreen]    = useState("setup");
  const [config,    setConfig]    = useState(null);
  const [questions, setQuestions] = useState([]);
  const [result,    setResult]    = useState(null);
  const [errMsg,    setErrMsg]    = useState("");

  const startFetch = async (cfg) => {
    setConfig(cfg);
    setScreen("loading");
    setErrMsg("");
    try {
      const qs = await fetchQuestions({ count: cfg.count, diff: cfg.diff, topic: cfg.topic });
      setQuestions(qs);
      setScreen("quiz");
    } catch (e) {
      setErrMsg(e.message || "Unknown error occurred.");
      setScreen("error");
    }
  };

  if (screen === "setup")   return <SetupScreen onStart={startFetch} />;
  if (screen === "loading") return <LoadingScreen />;
  if (screen === "error")   return <ErrorScreen message={errMsg} onRetry={() => startFetch(config)} />;
  if (screen === "quiz")    return (
    <QuizScreen
      questions={questions}
      topic={config.topic}
      onDone={(res) => { setResult(res); setScreen("result"); }}
    />
  );
  if (screen === "result")  return (
    <ResultScreen
      score={result.finalScore}
      total={result.total}
      history={result.history}
      topic={config.topic}
      onRetry={() => startFetch(config)}
      onBack={() => { setErrMsg(""); setScreen("setup"); }}
    />
  );
}