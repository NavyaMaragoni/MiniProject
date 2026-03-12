import { useCallback, useEffect, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type SeatStatus = "available" | "booked" | "selected" | "unavailable";
type SeatCategory = "recliner" | "premium" | "gold" | "silver";
type Gender = "male" | "female" | null;

interface Seat {
  id: string;
  row: string;
  number: number;
  status: SeatStatus;
  category: SeatCategory;
  gender?: Gender;   // NEW
}


interface CategoryInfo {
  label: string;
  price: number;
  color: string;
  activeColor: string;
  rows: string[];
}

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface ShowInfo {
  movieTitle: string;
  theatre: string;
  date: string;
  time: string;
  screen: string;
  format: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<SeatCategory, CategoryInfo> = {
  recliner: { label: "Recliner", price: 599, color: "rgba(167,139,250,0.25)", activeColor: "#a78bfa", rows: ["A", "B"] },
  premium:  { label: "Premium", price: 349, color: "rgba(56,189,248,0.2)",   activeColor: "#38bdf8", rows: ["C", "D", "E"] },
  gold:     { label: "Gold",    price: 249, color: "rgba(251,191,36,0.2)",   activeColor: "#fbbf24", rows: ["F", "G", "H", "I"] },
  silver:   { label: "Silver",  price: 149, color: "rgba(74,222,128,0.18)",  activeColor: "#4ade80", rows: ["J", "K", "L", "M"] },
};

const SEATS_PER_ROW: Record<string, number> = {
  A: 8, B: 8,
  C: 10, D: 10, E: 10,
  F: 12, G: 12, H: 12, I: 12,
  J: 14, K: 14, L: 14, M: 14,
};

const BOOKED_PROBABILITY = 0.3;
const UNAVAILABLE_PROBABILITY = 0.04;
const BOOKING_TIMEOUT_SECONDS = 600; // 10 min

// ─── Mock show info ───────────────────────────────────────────────────────────

const MOCK_SHOW: ShowInfo = {
  movieTitle: "Dune: Awakening",
  theatre: "PVR IMAX Forum Mall",
  date: "Sat, 15 Mar 2026",
  time: "7:00 PM",
  screen: "Screen 3",
  format: "IMAX 3D",
};

// ─── API Layer ────────────────────────────────────────────────────────────────
// AMPLIFY → API.get("CineCloudAPI", `/shows/${showId}/seats`, {})

async function fetchSeats(_showId: string): Promise<Seat[]> {
  await new Promise((r) => setTimeout(r, 1100));
  const seats: Seat[] = [];
  for (const [cat, cfg] of Object.entries(CATEGORY_CONFIG) as [SeatCategory, CategoryInfo][]) {
    for (const row of cfg.rows) {
      const count = SEATS_PER_ROW[row];
      for (let n = 1; n <= count; n++) {
        const rand = Math.random();
        let status: SeatStatus = "available";
        let gender: Gender = null;

        if (rand < BOOKED_PROBABILITY) {
          status = "booked";
          gender = Math.random() > 0.5 ? "male" : "female";
        }
        else if (rand < BOOKED_PROBABILITY + UNAVAILABLE_PROBABILITY) status = "unavailable";
        seats.push({ id: `${row}${n}`, row, number: n, status, category: cat,gender});
      }
    }
  }
  return seats;
};

// AMPLIFY → API.post("CineCloudAPI", "/bookings", { body: { showId, seatIds, userId } })
async function bookSeats(_showId: string, _seatIds: string[]): Promise<{ bookingId: string }> {
  await new Promise((r) => setTimeout(r, 1500));
  return { bookingId: `BK${Date.now()}` };
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SeatSelection() {
  const showId = "show_123"; // TODO: get from route params (expo-router: useLocalSearchParams)

  const [seatsState, setSeatsState] = useState<ApiState<Seat[]>>({ data: null, loading: true, error: null });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [timeLeft, setTimeLeft] = useState(BOOKING_TIMEOUT_SECONDS);
  const [bookingState, setBookingState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [bookingId, setBookingId] = useState<string | null>(null);

  // Fetch seats
  useEffect(() => {
    fetchSeats(showId)
      .then((data) => setSeatsState({ data, loading: false, error: null }))
      .catch(() => setSeatsState({ data: null, loading: false, error: "Failed to load seats. Please try again." }));
  }, [showId]);

  // Countdown timer
  useEffect(() => {
    if (seatsState.loading) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(interval); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [seatsState.loading]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const toggleSeat = useCallback((seat: Seat) => {
    if (seat.status === "booked" || seat.status === "unavailable") return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(seat.id)) next.delete(seat.id);
      else if (next.size < 10) next.add(seat.id);
      return next;
    });
  }, []);

  const selectedSeats = seatsState.data?.filter((s) => selectedIds.has(s.id)) ?? [];

  const totalAmount = selectedSeats.reduce((sum, seat) => {
    return sum + CATEGORY_CONFIG[seat.category].price;
  }, 0);

  const convenienceFee = Math.round(totalAmount * 0.05);
  const grandTotal = totalAmount + convenienceFee;

  const handleBook = async () => {
    if (selectedIds.size === 0) return;
    setBookingState("loading");
    try {
      const result = await bookSeats(showId, Array.from(selectedIds));
      setBookingId(result.bookingId);
      setBookingState("success");
      // Update local seat status
      setSeatsState((prev) => ({
        ...prev,
        data: prev.data?.map((s) =>
          selectedIds.has(s.id) ? { ...s, status: "booked" as SeatStatus } : s
        ) ?? null,
      }));
      setSelectedIds(new Set());
    } catch {
      setBookingState("error");
    }
  };

  // Group seats by row
  const seatsByRow = seatsState.data?.reduce((acc, seat) => {
    if (!acc[seat.row]) acc[seat.row] = [];
    acc[seat.row].push(seat);
    return acc;
  }, {} as Record<string, Seat[]>) ?? {};

  const rows = Object.keys(seatsByRow).sort();

  const getCategoryForRow = (row: string): SeatCategory => {
    for (const [cat, cfg] of Object.entries(CATEGORY_CONFIG) as [SeatCategory, CategoryInfo][]) {
      if (cfg.rows.includes(row)) return cat;
    }
    return "silver";
  };

  const timerUrgent = timeLeft < 120;

  return (
    <div style={st.scrollContainer}>
      <div style={st.root}>
        <div style={st.blob1} />
        <div style={st.blob2} />

        {/* ── Navbar ── */}
        <nav style={st.navbar}>
          <div style={st.navLeft}>
            <button style={st.backBtn} onClick={() => window.history.back()}>← Back</button>
            <div style={st.logoRing}>
              <svg width="18" height="18" viewBox="0 0 28 28" fill="none">
                <path d="M14 2L24 8V20L14 26L4 20V8L14 2Z" fill="url(#hxS)" />
                <defs>
                  <linearGradient id="hxS" x1="4" y1="2" x2="24" y2="26" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#a78bfa" /><stop offset="1" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span style={st.brandName}>CineCLOUD</span>
          </div>

          {/* Timer */}
          <div style={{ ...st.timerBox, ...(timerUrgent ? st.timerUrgent : {}) }}>
            <span style={st.timerIcon}>{timerUrgent ? "🔴" : "⏱"}</span>
            <span style={st.timerText}>{formatTime(timeLeft)}</span>
            <span style={st.timerLabel}>remaining</span>
          </div>
        </nav>

        {/* ── Show Info Bar ── */}
        <div style={st.showBar}>
          <div>
            <p style={st.showTitle}>{MOCK_SHOW.movieTitle}</p>
            <p style={st.showMeta}>{MOCK_SHOW.theatre} &nbsp;·&nbsp; {MOCK_SHOW.screen}</p>
          </div>
          <div style={st.showBadges}>
            <span style={st.showBadge}>{MOCK_SHOW.format}</span>
            <span style={st.showBadge2}>{MOCK_SHOW.date}</span>
            <span style={st.showBadge2}>{MOCK_SHOW.time}</span>
          </div>
        </div>

        <div style={st.layout}>
          {/* ── Left: Seat Map ── */}
          <div style={st.seatMapWrap}>

            {/* Legend */}
            <div style={st.legend}>
            {[
  { label: "Available", color: "rgba(255,255,255,0.12)", border: "rgba(255,255,255,0.15)" },
  { label: "Selected",  color: "#7c3aed", border: "#a78bfa" },
  { label: "Male Booked", color: "#60a5fa", border: "#3b82f6" },
  { label: "Female Booked", color: "#f472b6", border: "#ec4899" },
  { label: "Unavailable", color: "rgba(255,255,255,0.04)", border: "rgba(255,255,255,0.06)" },
].map((item) => (
                <div key={item.label} style={st.legendItem}>
                  <div style={{ ...st.legendDot, background: item.color, border: `1px solid ${item.border}` }} />
                  <span style={st.legendLabel}>{item.label}</span>
                </div>
              ))}
            </div>

            {/* Screen */}
            <div style={st.screenWrap}>
              <div style={st.screenGlow} />
              <div style={st.screen}>
                <span style={st.screenText}>SCREEN</span>
              </div>
              <p style={st.screenSub}>All eyes this way</p>
            </div>

            {/* Seat Grid */}
            {seatsState.loading ? (
              <div style={st.loadingWrap}>
                <div style={st.spinner} />
                <p style={st.loadingText}>Fetching available seats…</p>
              </div>
            ) : seatsState.error ? (
              <div style={st.errorBox}>
                <p style={st.errorText}>⚠ {seatsState.error}</p>
                <button style={st.retryBtn} onClick={() => window.location.reload()}>Retry</button>
              </div>
            ) : (
              <div style={st.seatGrid}>
                {rows.map((row) => {
                  const cat = getCategoryForRow(row);
                  const cfg = CATEGORY_CONFIG[cat];
                  const isFirstRowOfCategory = cfg.rows[0] === row;
                  return (
                    <div key={row}>
                      {isFirstRowOfCategory && (
                        <div style={{ ...st.categoryDivider, borderColor: cfg.activeColor + "40" }}>
                          <span style={{ ...st.categoryLabel, color: cfg.activeColor }}>
                            {cfg.label} — ₹{cfg.price}
                          </span>
                        </div>
                      )}
                      <div style={st.rowWrap}>
                        <span style={st.rowLabel}>{row}</span>
                        <div style={st.rowSeats}>
                          {seatsByRow[row].map((seat, idx) => {
                            const isSelected = selectedIds.has(seat.id);
                            const isMaleBooked = seat.status === "booked" && seat.gender === "male";
                            const isFemaleBooked = seat.status === "booked" && seat.gender === "female";
                            const isUnavail = seat.status === "unavailable";
                            const midpoint = Math.floor(seatsByRow[row].length / 2);

                            return (
                              <>
                                {idx === midpoint && <div key={`gap-${row}`} style={st.aisle} />}
                                <button
                                  key={seat.id}
                                  style={{
                                    ...st.seat,
                                    ...(isMaleBooked ? { background: "#60a5fa", borderColor: "#3b82f6" } : {}),
                                    ...(isFemaleBooked ? { background: "#f472b6", borderColor: "#ec4899" } : {}),
                                    ...(isUnavail ? st.seatBooked : {}),
                                    ...(isSelected ? { ...st.seatSelected, background: cfg.activeColor } : {}),
                                  }}
                                  onClick={() => toggleSeat(seat)}
                                  disabled={(isMaleBooked || isFemaleBooked) || isUnavail}
                                  title={(isMaleBooked || isFemaleBooked)? "Already booked" : isUnavail ? "Unavailable" : `${seat.id} — ₹${cfg.price}`}
                                >
                                  {isMaleBooked && "M"}{isFemaleBooked && "F"}{!isMaleBooked && !isFemaleBooked && !isUnavail && (
  <span style={st.seatNum}>{seat.number}</span>)}
                                   </button>
                              </>
                            );
                          })}
                        </div>
                        <span style={st.rowLabel}>{row}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Right: Booking Summary ── */}
          <div style={st.summaryPanel}>
            <h3 style={st.summaryTitle}>Booking Summary</h3>

            {/* Category price reference */}
            <div style={st.priceRef}>
              {(Object.entries(CATEGORY_CONFIG) as [SeatCategory, CategoryInfo][]).map(([, cfg]) => (
                <div key={cfg.label} style={st.priceRefRow}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ ...st.catDot, background: cfg.activeColor }} />
                    <span style={st.priceRefLabel}>{cfg.label}</span>
                  </div>
                  <span style={st.priceRefVal}>₹{cfg.price}</span>
                </div>
              ))}
            </div>

            <div style={st.divider} />

            {/* Selected seats */}
            <div style={st.selectedSection}>
              <p style={st.selectedHeading}>Selected Seats {selectedIds.size > 0 && <span style={st.countBadge}>{selectedIds.size}</span>}</p>
              {selectedIds.size === 0 ? (
                <p style={st.emptyMsg}>Tap on seats to select</p>
              ) : (
                <div style={st.selectedTags}>
                  {selectedSeats.map((seat) => (
                    <div key={seat.id} style={{ ...st.seatTag, borderColor: CATEGORY_CONFIG[seat.category].activeColor + "60", color: CATEGORY_CONFIG[seat.category].activeColor }}>
                      {seat.id}
                      <button style={st.removeTag} onClick={() => toggleSeat(seat)}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={st.divider} />

            {/* Price breakdown */}
            <div style={st.breakdown}>
              <div style={st.breakdownRow}>
                <span style={st.breakdownLabel}>Subtotal</span>
                <span style={st.breakdownVal}>₹{totalAmount}</span>
              </div>
              <div style={st.breakdownRow}>
                <span style={st.breakdownLabel}>Convenience Fee (5%)</span>
                <span style={st.breakdownVal}>₹{convenienceFee}</span>
              </div>
              <div style={{ ...st.breakdownRow, ...st.breakdownTotal }}>
                <span>Total Payable</span>
                <span style={st.totalAmt}>₹{grandTotal}</span>
              </div>
            </div>

            {/* Success state */}
            {bookingState === "success" && bookingId && (
              <div style={st.successBox}>
                <span style={{ fontSize: 28 }}>🎉</span>
                <p style={st.successTitle}>Booking Confirmed!</p>
                <p style={st.successId}>ID: {bookingId}</p>
              </div>
            )}

            {bookingState === "error" && (
              <div style={st.errorBookBox}>
                <p style={st.errorText}>⚠ Booking failed. Please try again.</p>
              </div>
            )}

            {/* Proceed button */}
            {bookingState !== "success" && (
              <button
                style={{
                  ...st.proceedBtn,
                  ...(selectedIds.size === 0 || bookingState === "loading" || timeLeft === 0 ? st.proceedDisabled : {}),
                }}
                onClick={handleBook}
                disabled={selectedIds.size === 0 || bookingState === "loading" || timeLeft === 0}
              >
                {bookingState === "loading" ? (
                  <span>Processing…</span>
                ) : timeLeft === 0 ? (
                  <span>Session Expired</span>
                ) : selectedIds.size === 0 ? (
                  <span>Select Seats to Continue</span>
                ) : (
                  <span>Proceed to Pay — ₹{grandTotal} →</span>
                )}
              </button>
            )}

            <p style={st.maxNote}>Max 10 seats per booking</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const st: Record<string, React.CSSProperties> = {
  scrollContainer: { minHeight: "100vh", overflowY: "auto", overflowX: "hidden", background: "#080810", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" },
  root: { position: "relative", maxWidth: 1280, margin: "0 auto", padding: "0 20px 60px" },

  blob1: { position: "fixed", top: -80, left: -80, width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)", filter: "blur(50px)", pointerEvents: "none", zIndex: 0 },
  blob2: { position: "fixed", bottom: -80, right: -60, width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, rgba(56,189,248,0.12) 0%, transparent 70%)", filter: "blur(50px)", pointerEvents: "none", zIndex: 0 },

  // Navbar
  navbar: { position: "sticky", top: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(8,8,16,0.92)", backdropFilter: "blur(20px)", marginBottom: 0 },
  navLeft: { display: "flex", alignItems: "center", gap: 10 },
  backBtn: { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "7px 14px", color: "rgba(255,255,255,0.7)", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  logoRing: { width: 32, height: 32, borderRadius: 8, background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", display: "flex", alignItems: "center", justifyContent: "center" },
  brandName: { fontSize: 18, fontWeight: 800, letterSpacing: "-0.5px", background: "linear-gradient(135deg, #a78bfa, #38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },

  // Timer
  timerBox: { display: "flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 16px" },
  timerUrgent: { background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)" },
  timerIcon: { fontSize: 14 },
  timerText: { fontSize: 18, fontWeight: 800, color: "#fff", letterSpacing: "1px", fontVariantNumeric: "tabular-nums" },
  timerLabel: { fontSize: 11, color: "rgba(255,255,255,0.35)", fontWeight: 600 },

  // Show bar
  showBar: { display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(15,15,28,0.7)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "16px 22px", margin: "16px 0 24px", backdropFilter: "blur(12px)" },
  showTitle: { margin: "0 0 4px", fontSize: 18, fontWeight: 800, color: "#fff", letterSpacing: "-0.3px" },
  showMeta: { margin: 0, fontSize: 13, color: "rgba(255,255,255,0.4)" },
  showBadges: { display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" },
  showBadge: { background: "rgba(124,58,237,0.2)", border: "1px solid rgba(167,139,250,0.3)", color: "#a78bfa", fontSize: 12, fontWeight: 700, padding: "4px 12px", borderRadius: 20 },
  showBadge2: { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.6)", fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 20 },

  // Layout
  layout: { display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" },

  // Seat map
  seatMapWrap: { background: "rgba(12,12,22,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 20, padding: "28px 24px", backdropFilter: "blur(16px)" },

  legend: { display: "flex", gap: 20, marginBottom: 28, justifyContent: "center" },
  legendItem: { display: "flex", alignItems: "center", gap: 7 },
  legendDot: { width: 18, height: 18, borderRadius: 4 },
  legendLabel: { fontSize: 12, color: "rgba(255,255,255,0.45)", fontWeight: 600 },

  screenWrap: { textAlign: "center", marginBottom: 32, position: "relative" },
  screenGlow: { position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", width: "60%", height: 30, background: "radial-gradient(ellipse, rgba(167,139,250,0.25), transparent 70%)", filter: "blur(10px)" },
  screen: { background: "linear-gradient(90deg, transparent, rgba(167,139,250,0.15), rgba(56,189,248,0.15), transparent)", border: "none", borderTop: "2px solid rgba(167,139,250,0.5)", borderRadius: "50% 50% 0 0 / 10px 10px 0 0", padding: "10px 60px", display: "inline-block", position: "relative" },
  screenText: { fontSize: 11, fontWeight: 800, letterSpacing: "4px", color: "rgba(255,255,255,0.5)" },
  screenSub: { margin: "8px 0 0", fontSize: 11, color: "rgba(255,255,255,0.2)", letterSpacing: "0.5px" },

  seatGrid: { display: "flex", flexDirection: "column", gap: 5 },

  categoryDivider: { borderTop: "1px dashed", margin: "12px 0 8px", display: "flex", alignItems: "center", paddingTop: 8 },
  categoryLabel: { fontSize: 11, fontWeight: 800, letterSpacing: "0.8px", textTransform: "uppercase" },

  rowWrap: { display: "flex", alignItems: "center", gap: 8 },
  rowLabel: { fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.25)", width: 18, textAlign: "center", flexShrink: 0 },
  rowSeats: { display: "flex", gap: 5, flexWrap: "nowrap", alignItems: "center" },
  aisle: { width: 16, flexShrink: 0 },

  seat: { width: 28, height: 28, borderRadius: 5, border: "1px solid rgba(255,255,255,0.12)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0, flexShrink: 0, transition: "transform 0.1s, box-shadow 0.1s", position: "relative" },
  seatBooked: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.05)", cursor: "not-allowed", opacity: 0.4 },
  seatSelected: { border: "1.5px solid #fff", transform: "scale(1.1)", boxShadow: "0 0 10px rgba(124,58,237,0.6)" },
  seatNum: { fontSize: 8, color: "rgba(255,255,255,0.5)", fontWeight: 700 },

  loadingWrap: { display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "60px 0" },
  spinner: { width: 36, height: 36, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.1)", borderTopColor: "#a78bfa", animation: "spin 0.8s linear infinite" },
  loadingText: { color: "rgba(255,255,255,0.35)", fontSize: 14 },
  errorBox: { textAlign: "center", padding: "40px 0" },
  errorText: { color: "#f87171", fontSize: 14, margin: "0 0 12px" },
  retryBtn: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", borderRadius: 8, padding: "8px 20px", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "inherit" },

  // Summary panel
  summaryPanel: { background: "rgba(12,12,22,0.9)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "24px 20px", backdropFilter: "blur(16px)", position: "sticky", top: 72 },
  summaryTitle: { margin: "0 0 18px", fontSize: 17, fontWeight: 800, color: "#fff", letterSpacing: "-0.3px" },

  priceRef: { display: "flex", flexDirection: "column", gap: 10 },
  priceRefRow: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  priceRefLabel: { fontSize: 13, color: "rgba(255,255,255,0.55)", fontWeight: 600 },
  priceRefVal: { fontSize: 13, fontWeight: 700, color: "#fff" },
  catDot: { width: 10, height: 10, borderRadius: 3 },

  divider: { borderTop: "1px solid rgba(255,255,255,0.07)", margin: "18px 0" },

  selectedSection: { minHeight: 60 },
  selectedHeading: { margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.6px", display: "flex", alignItems: "center", gap: 8 },
  countBadge: { background: "rgba(124,58,237,0.3)", border: "1px solid rgba(167,139,250,0.4)", color: "#a78bfa", fontSize: 11, fontWeight: 800, padding: "2px 8px", borderRadius: 12 },
  emptyMsg: { color: "rgba(255,255,255,0.2)", fontSize: 13, fontStyle: "italic", margin: 0 },
  selectedTags: { display: "flex", flexWrap: "wrap", gap: 7 },
  seatTag: { display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.04)", border: "1px solid", borderRadius: 7, padding: "5px 10px", fontSize: 12, fontWeight: 700 },
  removeTag: { background: "none", border: "none", cursor: "pointer", color: "inherit", opacity: 0.6, fontSize: 10, padding: 0, fontFamily: "inherit" },

  breakdown: { display: "flex", flexDirection: "column", gap: 10 },
  breakdownRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  breakdownLabel: { fontSize: 13, color: "rgba(255,255,255,0.45)" },
  breakdownVal: { fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.7)" },
  breakdownTotal: { marginTop: 6, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.07)", fontSize: 15, fontWeight: 800, color: "#fff" },
  totalAmt: { fontSize: 20, fontWeight: 800, color: "#a78bfa" },

  proceedBtn: { width: "100%", marginTop: 18, background: "linear-gradient(135deg,#7c3aed,#0ea5e9)", border: "none", borderRadius: 12, padding: "14px 0", color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", letterSpacing: "0.2px", boxShadow: "0 4px 24px rgba(124,58,237,0.4)", fontFamily: "inherit" },
  proceedDisabled: { opacity: 0.4, cursor: "not-allowed", boxShadow: "none" },

  successBox: { background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)", borderRadius: 12, padding: "18px", textAlign: "center", marginTop: 16 },
  successTitle: { margin: "8px 0 4px", fontSize: 15, fontWeight: 800, color: "#4ade80" },
  successId: { margin: 0, fontSize: 12, color: "rgba(255,255,255,0.4)", fontFamily: "monospace" },
  errorBookBox: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 12, padding: "14px", marginTop: 14 },

  maxNote: { margin: "10px 0 0", fontSize: 11, color: "rgba(255,255,255,0.2)", textAlign: "center" },
};
