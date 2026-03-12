import { useState } from "react";

type Tab = "login" | "register";

interface FormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  dob: string;
  username: string;
  address: string;
}

const initialForm: FormData = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  phone: "",
  dob: "",
  username: "",
  address: "",
};

export default function AuthForm() {
  const [tab, setTab] = useState<Tab>("login");
  const [form, setForm] = useState<FormData>(initialForm);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handle = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit =async(e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const switchTab = (t: Tab) => {
    setTab(t);
    setForm(initialForm);
    setSubmitted(false);
  };

  return (
    <div style={styles.scrollContainer}>
        <div style={styles.root}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />
      <div style={styles.blob3} />

      <div style={styles.card}>
        {/* Brand */}
        <div style={styles.brand}>
          <div style={styles.logoRing}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M14 2L24 8V20L14 26L4 20V8L14 2Z" fill="url(#hex)" />
              <defs>
                <linearGradient id="hex" x1="4" y1="2" x2="24" y2="26" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#a78bfa" />
                  <stop offset="1" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span style={styles.brandName}>Nexus</span>
        </div>

        {/* Tabs */}
        <div style={styles.tabBar}>
          <button style={{ ...styles.tabBtn, ...(tab === "login" ? styles.tabActive : styles.tabInactive) }} onClick={() => switchTab("login")}>Sign In</button>
          <button style={{ ...styles.tabBtn, ...(tab === "register" ? styles.tabActive : styles.tabInactive) }} onClick={() => switchTab("register")}>Register</button>
          <div style={{ ...styles.tabSlider, transform: tab === "register" ? "translateX(100%)" : "translateX(0%)" }} />
        </div>

        {/* Heading */}
        <div style={styles.headingBlock}>
          <h1 style={styles.heading}>{tab === "login" ? "Welcome back" : "Create account"}</h1>
          <p style={styles.subheading}>{tab === "login" ? "Sign in to continue to your workspace." : "Fill in your details to get started."}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form} autoComplete="off">
          {tab === "register" && (
            <div style={styles.row}>
              <Field label="Full Name" icon="👤" name="fullName" value={form.fullName} onChange={handle} placeholder="Jane Doe" required />
              <Field label="Username" icon="@" name="username" value={form.username} onChange={handle} placeholder="janedoe" required />
            </div>
          )}

          <Field label="Email" icon="✉" name="email" type="email" value={form.email} onChange={handle} placeholder="jane@email.com" required fullWidth />

          {tab === "register" && (
            <div style={styles.row}>
              <Field label="Phone" icon="📞" name="phone" type="tel" value={form.phone} onChange={handle} placeholder="+91 98765 43210" required />
              <Field label="Date of Birth" icon="🗓" name="dob" type="date" value={form.dob} onChange={handle} required />
            </div>
          )}

          <PasswordField label="Password" name="password" value={form.password} onChange={handle} show={showPass} onToggle={() => setShowPass(!showPass)} placeholder="••••••••" />

          {tab === "register" && (
            <>
              <PasswordField label="Confirm Password" name="confirmPassword" value={form.confirmPassword} onChange={handle} show={showConfirm} onToggle={() => setShowConfirm(!showConfirm)} placeholder="••••••••" />
              <div style={{ ...styles.fieldWrap, gridColumn: "1 / -1" }}>
                <label style={styles.label}>📍 Address</label>
                <textarea name="address" value={form.address} onChange={handle} placeholder="Street, City, State, PIN" required rows={2} style={{ ...styles.input, resize: "none", height: "auto", paddingTop: 12 }} />
              </div>
            </>
          )}

          {tab === "login" && (
            <div style={styles.forgotRow}>
              <a href="#" style={styles.forgot}>Forgot password?</a>
            </div>
          )}

          <button type="submit" style={styles.submit}>
            {submitted ? <span style={{ color: "#86efac" }}>✓ {tab === "login" ? "Signed in!" : "Account created!"}</span> : tab === "login" ? "Sign In →" : "Create Account →"}
          </button>

          <p style={styles.switchText}>
            {tab === "login" ? "Don't have an account? " : "Already have an account? "}
            <button type="button" onClick={() => switchTab(tab === "login" ? "register" : "login")} style={styles.switchLink}>
              {tab === "login" ? "Register" : "Sign In"}
            </button>
          </p>
        </form>
      </div>
    </div>
    </div>
  );
}

function Field({ label, icon, name, value, onChange, placeholder, type = "text", required, fullWidth }: {
  label: string; icon: string; name: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; type?: string; required?: boolean; fullWidth?: boolean;
}) {
  return (
    <div style={{ ...styles.fieldWrap, ...(fullWidth ? { gridColumn: "1 / -1" } : {}) }}>
      <label style={styles.label}>{icon} {label}</label>
      <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} required={required} style={styles.input} />
    </div>
  );
}

function PasswordField({ label, name, value, onChange, show, onToggle, placeholder }: {
  label: string; name: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  show: boolean; onToggle: () => void; placeholder?: string;
}) {
  return (
    <div style={{ ...styles.fieldWrap, gridColumn: "1 / -1" }}>
      <label style={styles.label}>🔒 {label}</label>
      <div style={{ position: "relative" }}>
        <input type={show ? "text" : "password"} name={name} value={value} onChange={onChange} placeholder={placeholder} required style={{ ...styles.input, paddingRight: 48 }} />
        <button type="button" onClick={onToggle} style={styles.eyeBtn}>{show ? "🙈" : "👁"}</button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
root: {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "40px 16px",
  position: "relative",
  fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
},blob1: { position: "absolute", top: "-120px", left: "-100px", width: 480, height: 480, borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" },
  blob2: { position: "absolute", bottom: "-140px", right: "-80px", width: 440, height: 440, borderRadius: "50%", background: "radial-gradient(circle, rgba(56,189,248,0.2) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" },
  blob3: { position: "absolute", top: "40%", left: "50%", transform: "translate(-50%,-50%)", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(167,139,250,0.07) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none" },
  card: { position: "relative", zIndex: 1, background: "rgba(15,15,25,0.85)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24, padding: "36px 36px 32px", width: "100%", maxWidth: 560, boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(124,58,237,0.12)" },
  brand: { display: "flex", alignItems: "center", gap: 10, marginBottom: 28 },
  logoRing: { width: 44, height: 44, borderRadius: 12, background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", display: "flex", alignItems: "center", justifyContent: "center" },
  brandName: { fontSize: 22, fontWeight: 700, letterSpacing: "-0.5px", background: "linear-gradient(135deg, #a78bfa, #38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  tabBar: { display: "flex", position: "relative", background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 4, marginBottom: 28, border: "1px solid rgba(255,255,255,0.07)" },
  tabBtn: { flex: 1, border: "none", cursor: "pointer", borderRadius: 7, padding: "9px 0", fontSize: 14, fontWeight: 600, position: "relative", zIndex: 1, transition: "color 0.25s", background: "transparent" },
  tabActive: { color: "#fff" },
  tabInactive: { color: "rgba(255,255,255,0.4)" },
  tabSlider: { position: "absolute", top: 4, left: 4, width: "calc(50% - 4px)", height: "calc(100% - 8px)", borderRadius: 7, background: "linear-gradient(135deg, rgba(124,58,237,0.7), rgba(56,189,248,0.5))", boxShadow: "0 2px 12px rgba(124,58,237,0.4)", transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)" },
  headingBlock: { marginBottom: 24 },
  heading: { margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.5px", color: "#fff" },
  subheading: { margin: "6px 0 0", fontSize: 14, color: "rgba(255,255,255,0.45)" },
  form: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },
  row: { display: "contents" },
  fieldWrap: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 12, fontWeight: 600, letterSpacing: "0.4px", color: "rgba(255,255,255,0.55)", textTransform: "uppercase" },
  input: { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "11px 14px", color: "#fff", fontSize: 14, width: "100%", outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  eyeBtn: { position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 16, padding: 0 },
  forgotRow: { gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", marginTop: -4 },
  forgot: { fontSize: 13, color: "#a78bfa", textDecoration: "none", fontWeight: 500 },
  submit: { gridColumn: "1 / -1", marginTop: 4, background: "linear-gradient(135deg, #7c3aed, #0ea5e9)", border: "none", borderRadius: 12, padding: "13px 0", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", letterSpacing: "0.3px", boxShadow: "0 4px 24px rgba(124,58,237,0.4)" },
  switchText: { gridColumn: "1 / -1", textAlign: "center", fontSize: 13, color: "rgba(255,255,255,0.4)", margin: "4px 0 0" },
  switchLink: { background: "none", border: "none", cursor: "pointer", color: "#a78bfa", fontWeight: 600, fontSize: 13, padding: 0 },
scrollContainer: {
  minHeight: "100vh",
  overflowY: "auto",
  overflowX: "hidden",
  background: "#0a0a12",
},
};