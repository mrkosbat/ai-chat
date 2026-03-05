import { useState, useRef, useEffect } from "react";

const MASTER = { username: "kosbat", password: "Aiden123!", isMaster: true };
const STORAGE_KEY = "ai-chat-users";
const COOLDOWN_KEY = "ai-chat-reg-cooldown";
const MSG_LIMIT = 30;
const COOLDOWN_MS = 60 * 60 * 1000;
const SYSTEM_PROMPT = "You are a helpful, friendly, and concise AI assistant. Respond naturally and conversationally.";

// ── Storage (localStorage) ────────────────────────────────────────────────────
function loadUsers() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function saveUsers(u) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(u)); } catch {}
}
function getLastRegTime() {
  try { return parseInt(localStorage.getItem(COOLDOWN_KEY) || "0"); }
  catch { return 0; }
}
function setLastRegTime() {
  try { localStorage.setItem(COOLDOWN_KEY, String(Date.now())); } catch {}
}
function fmtCountdown(ms) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

// ── Stars ─────────────────────────────────────────────────────────────────────
function Stars() {
  const stars = Array.from({ length: 55 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: Math.random() * 1.8 + 0.4, delay: Math.random() * 5, dur: 3 + Math.random() * 3,
  }));
  return (
    <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}>
      {stars.map(s => <circle key={s.id} cx={`${s.x}%`} cy={`${s.y}%`} r={s.size} fill="#a78bfa"
        style={{ animation: `twinkle ${s.dur}s ${s.delay}s infinite ease-in-out` }} opacity="0.25" />)}
    </svg>
  );
}

// ── Auth ──────────────────────────────────────────────────────────────────────
function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("welcome");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleLogin = () => {
    setError("");
    if (!username || !password) return setError("Please fill in all fields.");
    if (username === MASTER.username && password === MASTER.password)
      return onLogin({ username: MASTER.username, isMaster: true, isPro: true, msgCount: 0 });
    const users = loadUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) return setError("Invalid username or password.");
    onLogin({ username: user.username, isMaster: false, isPro: !!user.isPro, msgCount: user.msgCount || 0 });
  };

  const handleRegister = () => {
    setError("");
    if (!username || !password || !confirm) return setError("Please fill in all fields.");
    if (username === MASTER.username) return setError("That username is taken.");
    if (password !== confirm) return setError("Passwords do not match.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    const elapsed = Date.now() - getLastRegTime();
    if (elapsed < COOLDOWN_MS) {
      return setError(`Registration is on cooldown. Try again in ${fmtCountdown(COOLDOWN_MS - elapsed)}.`);
    }
    const users = loadUsers();
    if (users.find(u => u.username === username)) return setError("Username already exists.");
    users.push({ username, password, isPro: false, msgCount: 0, joinedAt: new Date().toISOString() });
    saveUsers(users);
    setLastRegTime();
    setSuccess("Account created! Redirecting…");
    setTimeout(() => { setMode("login"); setSuccess(""); setUsername(""); setPassword(""); setConfirm(""); }, 1500);
  };

  const inp = { width: "100%", padding: "13px 16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: "10px", color: "#ede9fe", fontSize: "15px", outline: "none", fontFamily: "inherit", boxSizing: "border-box" };
  const btn = { width: "100%", padding: "13px", borderRadius: "10px", border: "none", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "white", fontSize: "15px", fontWeight: "600", cursor: "pointer", letterSpacing: "0.03em", boxShadow: "0 0 24px rgba(124,58,237,0.35)", fontFamily: "inherit" };

  if (mode === "welcome") return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"100vh", padding:"24px", position:"relative", zIndex:1 }}>
      <div style={{ animation:"fadeUp 0.7s ease", textAlign:"center", maxWidth:"420px", width:"100%" }}>
        <div style={{ fontSize:"56px", marginBottom:"16px", filter:"drop-shadow(0 0 24px rgba(167,139,250,0.7))" }}>✦</div>
        <h1 style={{ color:"#ede9fe", fontSize:"40px", fontFamily:"'Palatino Linotype',Palatino,serif", fontWeight:"700", margin:"0 0 12px" }}>Welcome</h1>
        <p style={{ color:"#7c6f9e", fontSize:"16px", margin:"0 0 52px", lineHeight:"1.6" }}>Your personal AI assistant, available anytime.</p>
        <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
          <button style={btn} onClick={() => setMode("login")}>Sign In</button>
          <button style={{ ...btn, background:"rgba(255,255,255,0.05)", boxShadow:"none", border:"1px solid rgba(167,139,250,0.22)" }} onClick={() => setMode("register")}>Create Account</button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"100vh", padding:"24px", position:"relative", zIndex:1 }}>
      <div style={{ animation:"fadeUp 0.5s ease", width:"100%", maxWidth:"400px" }}>
        <button onClick={() => { setMode("welcome"); setError(""); setUsername(""); setPassword(""); setConfirm(""); }}
          style={{ background:"none", border:"none", color:"#7c6f9e", cursor:"pointer", fontSize:"14px", marginBottom:"28px", padding:0, fontFamily:"inherit" }}>← Back</button>
        <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(167,139,250,0.14)", borderRadius:"20px", padding:"36px 32px", backdropFilter:"blur(20px)" }}>
          <div style={{ textAlign:"center", marginBottom:"28px" }}>
            <div style={{ fontSize:"28px", marginBottom:"8px" }}>✦</div>
            <h2 style={{ color:"#ede9fe", fontSize:"24px", fontFamily:"'Palatino Linotype',Palatino,serif", margin:"0 0 6px" }}>{mode === "login" ? "Sign In" : "Create Account"}</h2>
            <p style={{ color:"#5c5278", fontSize:"13px", margin:0 }}>{mode === "login" ? "Welcome back" : "Join the conversation"}</p>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
            <input style={inp} placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key === "Enter" && (mode === "login" ? handleLogin() : handleRegister())} />
            <input style={inp} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && (mode === "login" ? handleLogin() : handleRegister())} />
            {mode === "register" && <input style={inp} type="password" placeholder="Confirm Password" value={confirm} onChange={e => setConfirm(e.target.value)} onKeyDown={e => e.key === "Enter" && handleRegister()} />}
            {error && <div style={{ color:"#f87171", fontSize:"13px", textAlign:"center", padding:"8px 12px", background:"rgba(248,113,113,0.08)", borderRadius:"8px" }}>{error}</div>}
            {success && <div style={{ color:"#4ade80", fontSize:"13px", textAlign:"center", padding:"8px 12px", background:"rgba(74,222,128,0.08)", borderRadius:"8px" }}>{success}</div>}
            <button style={{ ...btn, marginTop:"6px" }} onClick={mode === "login" ? handleLogin : handleRegister}>{mode === "login" ? "Sign In" : "Register"}</button>
          </div>
          <p style={{ textAlign:"center", color:"#5c5278", fontSize:"13px", marginTop:"20px", marginBottom:0 }}>
            {mode === "login" ? "No account? " : "Already have one? "}
            <span style={{ color:"#a78bfa", cursor:"pointer" }} onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
              {mode === "login" ? "Register" : "Sign In"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Admin Panel ───────────────────────────────────────────────────────────────
function AdminPanel({ onBack }) {
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ username:"", password:"", isPro:false });
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");
  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => { setUsers(loadUsers()); }, []);

  useEffect(() => {
    const tick = () => setCooldownLeft(Math.max(0, COOLDOWN_MS - (Date.now() - getLastRegTime())));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const handleCreate = () => {
    setCreateError(""); setCreateSuccess("");
    if (!newUser.username || !newUser.password) return setCreateError("Please fill in username and password.");
    if (newUser.username === MASTER.username) return setCreateError("That username is reserved.");
    if (newUser.password.length < 6) return setCreateError("Password must be at least 6 characters.");
    const fresh = loadUsers();
    if (fresh.find(u => u.username === newUser.username)) return setCreateError("Username already exists.");
    fresh.push({ username: newUser.username, password: newUser.password, isPro: newUser.isPro, msgCount: 0, joinedAt: new Date().toISOString() });
    saveUsers(fresh);
    setUsers(fresh);
    setCreateSuccess(`Account "${newUser.username}" created!`);
    setNewUser({ username:"", password:"", isPro:false });
    setTimeout(() => setCreateSuccess(""), 3000);
  };

  const togglePro = (username) => {
    const updated = users.map(u => u.username === username ? { ...u, isPro: !u.isPro } : u);
    saveUsers(updated); setUsers(updated);
  };
  const deleteUser = (username) => {
    const updated = users.filter(u => u.username !== username);
    saveUsers(updated); setUsers(updated);
  };
  const resetMsgs = (username) => {
    const updated = users.map(u => u.username === username ? { ...u, msgCount: 0 } : u);
    saveUsers(updated); setUsers(updated);
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", padding:"32px 24px", position:"relative", zIndex:1 }}>
      <div style={{ width:"100%", maxWidth:"680px", animation:"fadeUp 0.4s ease" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"12px", marginBottom:"32px" }}>
          <button onClick={onBack} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(167,139,250,0.2)", color:"#a78bfa", cursor:"pointer", fontSize:"13px", padding:"7px 14px", borderRadius:"8px", fontFamily:"inherit" }}>← Chat</button>
          <div>
            <h2 style={{ color:"#ede9fe", fontSize:"20px", fontFamily:"'Palatino Linotype',Palatino,serif", margin:0 }}>Master Dashboard</h2>
            <p style={{ color:"#5c5278", fontSize:"12px", margin:0 }}>Manage users & Pro status</p>
          </div>
          <div style={{ marginLeft:"auto", background:"rgba(124,58,237,0.18)", border:"1px solid rgba(124,58,237,0.3)", borderRadius:"20px", padding:"4px 12px", color:"#a78bfa", fontSize:"12px" }}>👑 Master</div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"12px", marginBottom:"20px" }}>
          {[
            { label:"Total Users", value: users.length, color:"#a78bfa" },
            { label:"Pro Users", value: users.filter(u => u.isPro).length, color:"#fbbf24" },
            { label:"Free Users", value: users.filter(u => !u.isPro).length, color:"#60a5fa" },
          ].map(s => (
            <div key={s.label} style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(167,139,250,0.1)", borderRadius:"12px", padding:"16px", textAlign:"center" }}>
              <div style={{ color:s.color, fontSize:"26px", fontWeight:"700", fontFamily:"'Palatino Linotype',Palatino,serif" }}>{s.value}</div>
              <div style={{ color:"#5c5278", fontSize:"12px", marginTop:"4px" }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ background:"rgba(255,255,255,0.025)", border:`1px solid ${cooldownLeft > 0 ? "rgba(248,113,113,0.2)" : "rgba(74,222,128,0.2)"}`, borderRadius:"12px", padding:"12px 18px", marginBottom:"16px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <div style={{ color: cooldownLeft > 0 ? "#f87171" : "#4ade80", fontSize:"13px", fontWeight:"500" }}>
              {cooldownLeft > 0 ? "⏳ Public registration on cooldown" : "✅ Public registration open"}
            </div>
            <div style={{ color:"#5c5278", fontSize:"11px", marginTop:"2px" }}>
              {cooldownLeft > 0 ? `Reopens in ${fmtCountdown(cooldownLeft)}` : "Anyone can register right now"}
            </div>
          </div>
          <div style={{ color:"#5c5278", fontSize:"11px" }}>1hr cooldown</div>
        </div>

        <div style={{ background:"rgba(255,255,255,0.025)", border:"1px solid rgba(167,139,250,0.15)", borderRadius:"16px", padding:"20px", marginBottom:"20px" }}>
          <div style={{ color:"#a78bfa", fontSize:"13px", fontWeight:"600", letterSpacing:"0.05em", textTransform:"uppercase", marginBottom:"14px" }}>➕ Create Account</div>
          <div style={{ display:"flex", gap:"10px", flexWrap:"wrap" }}>
            <input value={newUser.username} onChange={e => setNewUser(p => ({...p, username:e.target.value}))}
              placeholder="Username" style={{ flex:"1 1 130px", padding:"10px 14px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(167,139,250,0.2)", borderRadius:"9px", color:"#ede9fe", fontSize:"14px", outline:"none", fontFamily:"inherit" }} />
            <input value={newUser.password} onChange={e => setNewUser(p => ({...p, password:e.target.value}))}
              placeholder="Password" type="password" style={{ flex:"1 1 130px", padding:"10px 14px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(167,139,250,0.2)", borderRadius:"9px", color:"#ede9fe", fontSize:"14px", outline:"none", fontFamily:"inherit" }} />
            <label style={{ display:"flex", alignItems:"center", gap:"7px", cursor:"pointer", color:"#fbbf24", fontSize:"13px", whiteSpace:"nowrap" }}>
              <input type="checkbox" checked={newUser.isPro} onChange={e => setNewUser(p => ({...p, isPro:e.target.checked}))} style={{ accentColor:"#fbbf24", width:"15px", height:"15px" }} />
              Grant Pro
            </label>
            <button onClick={handleCreate} style={{ padding:"10px 18px", background:"linear-gradient(135deg,#7c3aed,#4f46e5)", border:"none", borderRadius:"9px", color:"white", fontSize:"13px", fontWeight:"600", cursor:"pointer", fontFamily:"inherit", whiteSpace:"nowrap" }}>Create</button>
          </div>
          {createError && <div style={{ color:"#f87171", fontSize:"12px", marginTop:"10px", padding:"7px 12px", background:"rgba(248,113,113,0.08)", borderRadius:"7px" }}>{createError}</div>}
          {createSuccess && <div style={{ color:"#4ade80", fontSize:"12px", marginTop:"10px", padding:"7px 12px", background:"rgba(74,222,128,0.08)", borderRadius:"7px" }}>{createSuccess}</div>}
        </div>

        <div style={{ background:"rgba(255,255,255,0.025)", border:"1px solid rgba(167,139,250,0.12)", borderRadius:"16px", overflow:"hidden" }}>
          <div style={{ padding:"14px 20px", borderBottom:"1px solid rgba(167,139,250,0.08)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ color:"#7c6f9e", fontSize:"12px", letterSpacing:"0.07em", textTransform:"uppercase" }}>Registered Accounts</span>
            <span style={{ color:"#a78bfa", fontSize:"13px", fontWeight:"600" }}>{users.length} users</span>
          </div>
          {users.length === 0 ? (
            <div style={{ padding:"52px", textAlign:"center", color:"#5c5278", fontSize:"15px" }}>No registered accounts yet.</div>
          ) : users.map((u, i) => (
            <div key={u.username} style={{ display:"flex", alignItems:"center", padding:"14px 20px", gap:"12px", borderBottom: i < users.length - 1 ? "1px solid rgba(167,139,250,0.07)" : "none", flexWrap:"wrap" }}>
              <div style={{ width:"36px", height:"36px", borderRadius:"50%", background:`hsl(${(u.username.charCodeAt(0) * 47) % 360},55%,32%)`, display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontSize:"14px", fontWeight:"700", flexShrink:0 }}>
                {u.username[0].toUpperCase()}
              </div>
              <div style={{ flex:1, minWidth:"120px" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"7px" }}>
                  <span style={{ color:"#ede9fe", fontSize:"14px", fontWeight:"500" }}>{u.username}</span>
                  {u.isPro && <span style={{ background:"rgba(251,191,36,0.15)", border:"1px solid rgba(251,191,36,0.3)", color:"#fbbf24", fontSize:"10px", padding:"2px 7px", borderRadius:"20px" }}>PRO</span>}
                </div>
                <div style={{ color:"#5c5278", fontSize:"11px", marginTop:"2px" }}>
                  {u.isPro ? "∞ messages" : `${u.msgCount || 0} / ${MSG_LIMIT} used`} · Joined {u.joinedAt ? new Date(u.joinedAt).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "Unknown"}
                </div>
              </div>
              <div style={{ display:"flex", gap:"6px", flexShrink:0 }}>
                <button onClick={() => togglePro(u.username)} style={{ background: u.isPro ? "rgba(251,191,36,0.12)" : "rgba(255,255,255,0.05)", border:`1px solid ${u.isPro ? "rgba(251,191,36,0.3)" : "rgba(167,139,250,0.2)"}`, color: u.isPro ? "#fbbf24" : "#a78bfa", cursor:"pointer", fontSize:"11px", padding:"5px 10px", borderRadius:"7px", fontFamily:"inherit", whiteSpace:"nowrap" }}>
                  {u.isPro ? "Revoke Pro" : "Grant Pro"}
                </button>
                {!u.isPro && (u.msgCount || 0) > 0 && (
                  <button onClick={() => resetMsgs(u.username)} style={{ background:"rgba(96,165,250,0.1)", border:"1px solid rgba(96,165,250,0.2)", color:"#60a5fa", cursor:"pointer", fontSize:"11px", padding:"5px 10px", borderRadius:"7px", fontFamily:"inherit" }}>Reset</button>
                )}
                <button onClick={() => deleteUser(u.username)} style={{ background:"rgba(248,113,113,0.08)", border:"1px solid rgba(248,113,113,0.18)", color:"#f87171", cursor:"pointer", fontSize:"11px", padding:"5px 10px", borderRadius:"7px", fontFamily:"inherit" }}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Limit Modal ───────────────────────────────────────────────────────────────
function LimitModal({ onClose }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100, padding:"24px", backdropFilter:"blur(6px)" }}>
      <div style={{ background:"#0f0d1a", border:"1px solid rgba(251,191,36,0.3)", borderRadius:"20px", padding:"40px 36px", maxWidth:"380px", width:"100%", textAlign:"center", animation:"fadeUp 0.4s ease", boxShadow:"0 0 60px rgba(251,191,36,0.1)" }}>
        <div style={{ fontSize:"44px", marginBottom:"16px" }}>⚡</div>
        <h2 style={{ color:"#ede9fe", fontSize:"22px", fontFamily:"'Palatino Linotype',Palatino,serif", margin:"0 0 10px" }}>Message Limit Reached</h2>
        <p style={{ color:"#7c6f9e", fontSize:"14px", lineHeight:"1.6", margin:"0 0 28px" }}>
          You've used all <strong style={{ color:"#ede9fe" }}>{MSG_LIMIT} free messages</strong>. Upgrade to Pro for unlimited access.
        </p>
        <div style={{ background:"rgba(251,191,36,0.06)", border:"1px solid rgba(251,191,36,0.2)", borderRadius:"12px", padding:"18px", marginBottom:"24px" }}>
          <div style={{ color:"#fbbf24", fontSize:"18px", fontWeight:"700", marginBottom:"6px" }}>✦ Pro Plan</div>
          <div style={{ color:"#a78bfa", fontSize:"13px", lineHeight:"1.7" }}>
            ∞ Unlimited messages<br/>
            ⚡ Priority responses<br/>
            👑 Pro badge
          </div>
        </div>
        <p style={{ color:"#5c5278", fontSize:"12px", margin:"0 0 20px" }}>Ask an admin to upgrade your account.</p>
        <button onClick={onClose} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(167,139,250,0.2)", color:"#a78bfa", cursor:"pointer", fontSize:"13px", padding:"9px 20px", borderRadius:"9px", fontFamily:"inherit" }}>Close</button>
      </div>
    </div>
  );
}

// ── Chat ──────────────────────────────────────────────────────────────────────
function ChatPage({ user, onLogout, onAdmin, onUpdateUser }) {
  const [messages, setMessages] = useState([
    { role:"assistant", content:`Hey ${user.username}! I'm your AI assistant. What's on your mind?` }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLimit, setShowLimit] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, loading]);

  const isLimited = !user.isPro && !user.isMaster;
  const msgsLeft = isLimited ? Math.max(0, MSG_LIMIT - (user.msgCount || 0)) : null;
  const hitLimit = isLimited && msgsLeft === 0;

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    if (hitLimit) { setShowLimit(true); return; }

    const userMsg = { role:"user", content:text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    if (isLimited) {
      const newCount = (user.msgCount || 0) + 1;
      const users = loadUsers();
      saveUsers(users.map(u => u.username === user.username ? { ...u, msgCount: newCount } : u));
      onUpdateUser({ ...user, msgCount: newCount });
    }

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000, system:SYSTEM_PROMPT,
          messages:newMessages.map(m => ({ role:m.role, content:m.content })),
        }),
      });
      const data = await response.json();
      const reply = data.content?.map(b => b.text).join("") || "Sorry, I couldn't respond.";
      setMessages(prev => [...prev, { role:"assistant", content:reply }]);
    } catch {
      setMessages(prev => [...prev, { role:"assistant", content:"Oops! Something went wrong." }]);
    } finally { setLoading(false); }
  };

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <div style={{ display:"flex", flexDirection:"column", minHeight:"100vh", position:"relative", zIndex:1 }}>
      {showLimit && <LimitModal onClose={() => setShowLimit(false)} />}
      <div style={{ maxWidth:"720px", width:"100%", margin:"0 auto", padding:"20px 24px 12px", display:"flex", alignItems:"center", gap:"10px" }}>
        <div style={{ width:"34px", height:"34px", borderRadius:"50%", background:"linear-gradient(135deg,#7c3aed,#4f46e5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"15px", boxShadow:"0 0 16px rgba(124,58,237,0.4)", flexShrink:0 }}>✦</div>
        <div>
          <div style={{ color:"#ede9fe", fontSize:"16px", fontFamily:"'Palatino Linotype',Palatino,serif", fontWeight:"600" }}>AI Assistant</div>
          <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
            <span style={{ color:"#5c5278", fontSize:"11px", letterSpacing:"0.07em", textTransform:"uppercase" }}>@{user.username}</span>
            {user.isMaster && <span style={{ background:"rgba(124,58,237,0.2)", border:"1px solid rgba(124,58,237,0.35)", color:"#a78bfa", fontSize:"10px", padding:"1px 7px", borderRadius:"20px" }}>MASTER</span>}
            {user.isPro && !user.isMaster && <span style={{ background:"rgba(251,191,36,0.15)", border:"1px solid rgba(251,191,36,0.3)", color:"#fbbf24", fontSize:"10px", padding:"1px 7px", borderRadius:"20px" }}>PRO</span>}
          </div>
        </div>
        <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:"8px" }}>
          {isLimited && (
            <div style={{ background: msgsLeft <= 5 ? "rgba(248,113,113,0.1)" : "rgba(255,255,255,0.04)", border:`1px solid ${msgsLeft <= 5 ? "rgba(248,113,113,0.25)" : "rgba(167,139,250,0.15)"}`, borderRadius:"20px", padding:"5px 12px", fontSize:"12px", color: msgsLeft <= 5 ? "#f87171" : "#7c6f9e", whiteSpace:"nowrap" }}>
              {msgsLeft} / {MSG_LIMIT} left
            </div>
          )}
          {user.isMaster && (
            <button onClick={onAdmin} style={{ background:"rgba(124,58,237,0.14)", border:"1px solid rgba(124,58,237,0.28)", color:"#a78bfa", cursor:"pointer", fontSize:"12px", padding:"6px 12px", borderRadius:"8px", fontFamily:"inherit" }}>👑 Admin</button>
          )}
          <button onClick={onLogout} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(167,139,250,0.15)", color:"#7c6f9e", cursor:"pointer", fontSize:"12px", padding:"6px 12px", borderRadius:"8px", fontFamily:"inherit" }}>Sign Out</button>
        </div>
      </div>
      <div style={{ maxWidth:"720px", width:"100%", margin:"0 auto", height:"1px", background:"linear-gradient(90deg,transparent,#2a2048,transparent)" }} />

      <div style={{ flex:1, maxWidth:"720px", width:"100%", margin:"0 auto", padding:"20px 24px", display:"flex", flexDirection:"column", gap:"18px" }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display:"flex", flexDirection:msg.role === "user" ? "row-reverse" : "row", alignItems:"flex-start", gap:"10px", animation:"fadeUp 0.3s ease" }}>
            <div style={{ width:"30px", height:"30px", borderRadius:"50%", flexShrink:0, background: msg.role === "assistant" ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "linear-gradient(135deg,#0ea5e9,#6366f1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"12px", fontWeight:"700", color:"white" }}>
              {msg.role === "assistant" ? "✦" : user.username[0].toUpperCase()}
            </div>
            <div style={{ maxWidth:"76%", padding:"12px 16px", borderRadius: msg.role === "user" ? "18px 4px 18px 18px" : "4px 18px 18px 18px", background: msg.role === "user" ? "rgba(14,165,233,0.1)" : "rgba(255,255,255,0.04)", border:`1px solid ${msg.role === "user" ? "rgba(14,165,233,0.18)" : "rgba(167,139,250,0.1)"}`, color:"#e2ddf0", fontSize:"15px", lineHeight:"1.65" }}>
              {msg.content.split("\n").map((l, j, a) => <span key={j}>{l}{j < a.length - 1 && <br />}</span>)}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display:"flex", alignItems:"flex-start", gap:"10px" }}>
            <div style={{ width:"30px", height:"30px", borderRadius:"50%", background:"linear-gradient(135deg,#7c3aed,#4f46e5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"12px" }}>✦</div>
            <div style={{ padding:"14px 18px", borderRadius:"4px 18px 18px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(167,139,250,0.1)", display:"flex", gap:"5px", alignItems:"center" }}>
              {[0,1,2].map(d => <div key={d} style={{ width:"7px", height:"7px", borderRadius:"50%", background:"#a78bfa", animation:`bounce 1.2s ${d*0.2}s infinite ease-in-out` }} />)}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{ maxWidth:"720px", width:"100%", margin:"0 auto", padding:"12px 24px 28px", position:"sticky", bottom:0, background:"linear-gradient(to top,#080610 80%,transparent)" }}>
        {hitLimit ? (
          <div style={{ textAlign:"center", padding:"18px", background:"rgba(251,191,36,0.06)", border:"1px solid rgba(251,191,36,0.2)", borderRadius:"14px" }}>
            <div style={{ color:"#fbbf24", fontSize:"14px", marginBottom:"6px" }}>⚡ You've reached your free message limit</div>
            <div style={{ color:"#5c5278", fontSize:"12px" }}>Ask an admin to upgrade your account to Pro for unlimited messages.</div>
          </div>
        ) : (
          <>
            <div style={{ display:"flex", alignItems:"flex-end", gap:"10px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(167,139,250,0.18)", borderRadius:"16px", padding:"10px 10px 10px 16px" }}>
              <textarea value={input} onChange={e => { setInput(e.target.value); e.target.style.height="auto"; e.target.style.height=Math.min(e.target.scrollHeight,140)+"px"; }}
                onKeyDown={handleKey} placeholder="Send a message…" rows={1}
                style={{ flex:1, background:"transparent", border:"none", outline:"none", color:"#e2ddf0", fontSize:"15px", lineHeight:"1.6", resize:"none", fontFamily:"inherit", maxHeight:"140px", overflowY:"auto", padding:"4px 0" }} />
              <button onClick={sendMessage} disabled={!input.trim() || loading}
                style={{ width:"38px", height:"38px", borderRadius:"10px", background: input.trim() && !loading ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "rgba(255,255,255,0.06)", border:"none", cursor: input.trim() && !loading ? "pointer" : "not-allowed", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"16px", color:"white", flexShrink:0, transition:"all 0.2s" }}>↑</button>
            </div>
            <div style={{ textAlign:"center", color:"#3d3258", fontSize:"11px", marginTop:"8px", letterSpacing:"0.05em" }}>Enter to send · Shift+Enter for new line</div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("auth");

  return (
    <div style={{ background:"#080610", minHeight:"100vh", fontFamily:"'Georgia',serif" }}>
      <Stars />
      <div style={{ position:"fixed", top:"25%", left:"50%", transform:"translateX(-50%)", width:"700px", height:"700px", background:"radial-gradient(circle,rgba(124,58,237,0.06) 0%,transparent 70%)", pointerEvents:"none", zIndex:0 }} />
      {view === "auth" && <AuthPage onLogin={u => { setUser(u); setView("chat"); }} />}
      {view === "chat" && user && <ChatPage user={user} onLogout={() => { setUser(null); setView("auth"); }} onAdmin={() => setView("admin")} onUpdateUser={setUser} />}
      {view === "admin" && user?.isMaster && <AdminPanel onBack={() => setView("chat")} />}
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes bounce { 0%,80%,100%{transform:scale(0.6);opacity:0.4} 40%{transform:scale(1);opacity:1} }
        @keyframes twinkle { 0%,100%{opacity:0.12} 50%{opacity:0.5} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:transparent} ::-webkit-scrollbar-thumb{background:#2a2048;border-radius:4px}
        textarea::placeholder,input::placeholder{color:#3d3258} input,textarea{caret-color:#a78bfa}
        *{box-sizing:border-box}
      `}</style>
    </div>
  );
}
