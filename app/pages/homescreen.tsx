import { useState, useEffect } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Movie {
  id: string;
  title: string;
  genre: string[];
  rating: number;
  votes: string;
  duration: string;
  language: string;
  poster: string;
  badge?: "NEW" | "TRENDING" | "EXCLUSIVE";
  releaseDate?: string;
}

interface Event {
  id: string;
  title: string;
  category: string;
  date: string;
  venue: string;
  price: string;
  image: string;
}

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

// ─── API Layer (swap these with real Amplify calls later) ─────────────────────
//
// HOW TO INTEGRATE WITH AWS AMPLIFY:
//   1. import { API } from "aws-amplify";
//   2. Replace each mock function body with:
//      return await API.get("CineCloudAPI", "/endpoint", { queryStringParameters: { city } });
//   3. The rest of the component stays exactly the same.

async function fetchNowShowing(_city: string): Promise<Movie[]> {
  // AMPLIFY → API.get("CineCloudAPI", "/movies/nowshowing", { queryStringParameters: { city: _city } })
  await new Promise((r) => setTimeout(r, 900));
  return MOCK_MOVIES;
}

async function fetchComingSoon(): Promise<Movie[]> {
  // AMPLIFY → API.get("CineCloudAPI", "/movies/comingsoon", {})
  await new Promise((r) => setTimeout(r, 700));
  return MOCK_COMING_SOON;
}

async function fetchEvents(_city: string): Promise<Event[]> {
  // AMPLIFY → API.get("CineCloudAPI", "/events", { queryStringParameters: { city: _city } })
  await new Promise((r) => setTimeout(r, 600));
  return MOCK_EVENTS;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_MOVIES: Movie[] = [
  { id: "1", title: "Interstellar Echoes", genre: ["Sci-Fi", "Thriller"], rating: 9.1, votes: "42.3K", duration: "2h 48m", language: "English", poster: "linear-gradient(135deg,#1a0533,#3b1f6b,#0ea5e9)", badge: "TRENDING" },
  { id: "2", title: "Kalki 3.0", genre: ["Action", "Fantasy"], rating: 8.7, votes: "1.2M", duration: "3h 02m", language: "Telugu", poster: "linear-gradient(135deg,#3b0000,#7c1a1a,#f59e0b)", badge: "NEW" },
  { id: "3", title: "Dune: Awakening", genre: ["Sci-Fi", "Epic"], rating: 9.3, votes: "88.1K", duration: "2h 55m", language: "English", poster: "linear-gradient(135deg,#2d1a00,#78450a,#fbbf24)", badge: "EXCLUSIVE" },
  { id: "4", title: "Metro Nights", genre: ["Drama", "Romance"], rating: 8.2, votes: "14.5K", duration: "2h 10m", language: "Hindi", poster: "linear-gradient(135deg,#0a1628,#1e3a5f,#a78bfa)" },
  { id: "5", title: "Phantom Protocol", genre: ["Action", "Spy"], rating: 8.5, votes: "33.2K", duration: "2h 22m", language: "English", poster: "linear-gradient(135deg,#001a0a,#0a4a1f,#34d399)", badge: "NEW" },
  { id: "6", title: "Aadujeevitham 2", genre: ["Survival", "Drama"], rating: 9.0, votes: "56.4K", duration: "2h 35m", language: "Malayalam", poster: "linear-gradient(135deg,#1a1200,#5c4200,#d97706)" },
];

const MOCK_COMING_SOON: Movie[] = [
  { id: "cs1", title: "Avengers: Twilight", genre: ["Action", "Superhero"], rating: 0, votes: "0", duration: "TBA", language: "English", poster: "linear-gradient(135deg,#1a0010,#5c0025,#f43f5e)", releaseDate: "Jun 27, 2026" },
  { id: "cs2", title: "Pushpa 3: Inferno", genre: ["Action", "Drama"], rating: 0, votes: "0", duration: "TBA", language: "Telugu", poster: "linear-gradient(135deg,#1a0500,#6b1c00,#f97316)", releaseDate: "Jul 15, 2026" },
  { id: "cs3", title: "RRR: Legacy", genre: ["Period", "Action"], rating: 0, votes: "0", duration: "TBA", language: "Telugu", poster: "linear-gradient(135deg,#000d1a,#003366,#0ea5e9)", releaseDate: "Aug 03, 2026" },
  { id: "cs4", title: "Hera Pheri 4", genre: ["Comedy"], rating: 0, votes: "0", duration: "TBA", language: "Hindi", poster: "linear-gradient(135deg,#1a1500,#5c4e00,#facc15)", releaseDate: "Sep 12, 2026" },
];

const MOCK_EVENTS: Event[] = [
  { id: "e1", title: "Arijit Singh Live", category: "Music", date: "Mar 22, 2026", venue: "DY Patil Stadium, Mumbai", price: "₹999 onwards", image: "linear-gradient(135deg,#1a0030,#5c0090,#c084fc)" },
  { id: "e2", title: "IPL: MI vs CSK", category: "Sports", date: "Mar 28, 2026", venue: "Wankhede Stadium, Mumbai", price: "₹500 onwards", image: "linear-gradient(135deg,#001433,#004b99,#38bdf8)" },
  { id: "e3", title: "Sunburn Festival", category: "Music", date: "Apr 05, 2026", venue: "Vagator Beach, Goa", price: "₹1,499 onwards", image: "linear-gradient(135deg,#1a0015,#7c003a,#fb7185)" },
];

const CITIES = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune"];
const FILTERS = ["All", "Hindi", "English", "Telugu", "Tamil", "Malayalam"];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function HomeScreen() {
  const [city, setCity] = useState("Hyderabad");
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState<"movies" | "stream" | "events" | "sports">("movies");

  const [nowShowing, setNowShowing] = useState<ApiState<Movie[]>>({ data: null, loading: true, error: null });
  const [comingSoon, setComingSoon] = useState<ApiState<Movie[]>>({ data: null, loading: true, error: null });
  const [events, setEvents] = useState<ApiState<Event[]>>({ data: null, loading: true, error: null });

  useEffect(() => {
    setNowShowing({ data: null, loading: true, error: null });
    setComingSoon({ data: null, loading: true, error: null });
    setEvents({ data: null, loading: true, error: null });

    fetchNowShowing(city)
      .then((data) => setNowShowing({ data, loading: false, error: null }))
      .catch(() => setNowShowing({ data: null, loading: false, error: "Failed to load movies." }));

    fetchComingSoon()
      .then((data) => setComingSoon({ data, loading: false, error: null }))
      .catch(() => setComingSoon({ data: null, loading: false, error: "Failed to load." }));

    fetchEvents(city)
      .then((data) => setEvents({ data, loading: false, error: null }))
      .catch(() => setEvents({ data: null, loading: false, error: "Failed to load events." }));
  }, [city]);

  const filteredMovies = nowShowing.data?.filter((m) => {
    const matchLang = activeFilter === "All" || m.language === activeFilter;
    const matchSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchLang && matchSearch;
  });

  return (
    <div style={s.scrollContainer}>
      <div style={s.root}>
        <div style={s.blob1} />
        <div style={s.blob2} />
        <div style={s.blob3} />

        {/* ── Navbar ── */}
        <nav style={s.navbar}>
          <div style={s.navLeft}>
            <div style={s.logoRing}>
              <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
                <path d="M14 2L24 8V20L14 26L4 20V8L14 2Z" fill="url(#hx2)" />
                <defs>
                  <linearGradient id="hx2" x1="4" y1="2" x2="24" y2="26" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#a78bfa" /><stop offset="1" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span style={s.brandName}>CineCLOUD</span>
          </div>

          <div style={s.searchWrap}>
            <span style={s.searchIcon}>🔍</span>
            <input
              style={s.searchInput}
              placeholder="Search movies, events, plays…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ position: "relative" }}>
            <button style={s.cityBtn} onClick={() => setShowCityPicker(!showCityPicker)}>
              📍 {city} <span style={{ opacity: 0.5, fontSize: 11 }}>▾</span>
            </button>
            {showCityPicker && (
              <div style={s.cityDropdown}>
                {CITIES.map((c) => (
                  <button
                    key={c}
                    style={{ ...s.cityOption, ...(c === city ? s.cityOptionActive : {}) }}
                    onClick={() => { setCity(c); setShowCityPicker(false); }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button style={s.signInBtn}>Sign In</button>
        </nav>

        {/* ── Section Tabs ── */}
        <div style={s.sectionTabs}>
          {(["movies", "stream", "events", "sports"] as const).map((sec) => (
            <button
              key={sec}
              style={{ ...s.sectionTab, ...(activeSection === sec ? s.sectionTabActive : {}) }}
              onClick={() => setActiveSection(sec)}
            >
              {sec === "movies" && "🎬 "}{sec === "stream" && "📺 "}{sec === "events" && "🎤 "}{sec === "sports" && "🏏 "}
              {sec.charAt(0).toUpperCase() + sec.slice(1)}
            </button>
          ))}
        </div>

        {/* ── Hero Banner ── */}
        <div style={s.heroBanner}>
          <div style={s.heroContent}>
            <span style={s.heroBadge}>⚡ NOW SHOWING</span>
            <h1 style={s.heroTitle}>Dune: Awakening</h1>
            <p style={s.heroMeta}>2h 55m &nbsp;|&nbsp; English, Hindi &nbsp;|&nbsp; Sci-Fi, Epic</p>
            <div style={s.heroStars}>
              {"★★★★★".split("").map((star, i) => (
                <span key={i} style={{ color: "#fbbf24", fontSize: 18 }}>{star}</span>
              ))}
              <span style={s.heroRating}>9.3 / 10</span>
            </div>
            <button style={s.heroBookBtn}>Book Tickets →</button>
          </div>
          <div style={s.heroVisual}>
            <div style={s.heroPosterGlow} />
            <div style={s.heroPoster}><span style={{ fontSize: 48 }}>🌌</span></div>
          </div>
        </div>

        {/* ── Language Filters ── */}
        <div style={s.filterRow}>
          {FILTERS.map((f) => (
            <button
              key={f}
              style={{ ...s.filterChip, ...(activeFilter === f ? s.filterChipActive : {}) }}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* ── Now Showing ── */}
        <Section title="Now Showing" emoji="🎬" loading={nowShowing.loading} error={nowShowing.error}>
          <div style={s.movieGrid}>
            {filteredMovies?.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
            {filteredMovies?.length === 0 && (
              <p style={{ color: "rgba(255,255,255,0.3)", gridColumn: "1/-1" }}>No movies found.</p>
            )}
          </div>
        </Section>

        {/* ── Coming Soon ── */}
        <Section title="Coming Soon" emoji="🗓" loading={comingSoon.loading} error={comingSoon.error}>
          <div style={s.movieGridScroll}>
            {comingSoon.data?.map((movie) => <ComingSoonCard key={movie.id} movie={movie} />)}
          </div>
        </Section>

        {/* ── Events ── */}
        <Section title="Events & Concerts" emoji="🎤" loading={events.loading} error={events.error}>
          <div style={s.eventsGrid}>
            {events.data?.map((ev) => <EventCard key={ev.id} event={ev} />)}
          </div>
        </Section>

        {/* ── Footer ── */}
        <footer style={s.footer}>
          <div style={s.footerBrand}>
            <span style={s.brandName}>CineCLOUD</span>
            <span style={s.footerTagline}>Powered by the cloud. Built for cinema lovers.</span>
          </div>
          <p style={s.footerCopy}>© 2026 CineCLOUD Technologies. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Section({ title, emoji, loading, error, children }: {
  title: string; emoji: string; loading: boolean; error: string | null; children: React.ReactNode;
}) {
  return (
    <section style={s.section}>
      <div style={s.sectionHeader}>
        <h2 style={s.sectionTitle}>{emoji} {title}</h2>
        <button style={s.seeAll}>See all →</button>
      </div>
      {loading ? <SkeletonRow /> : error ? <ErrorMsg msg={error} /> : children}
    </section>
  );
}

function MovieCard({ movie }: { movie: Movie }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{ ...s.movieCard, ...(hovered ? s.movieCardHover : {}) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ ...s.moviePoster, background: movie.poster }}>
        {movie.badge && (
          <span style={{ ...s.badge, ...(movie.badge === "TRENDING" ? s.badgeTrend : movie.badge === "EXCLUSIVE" ? s.badgeEx : s.badgeNew) }}>
            {movie.badge}
          </span>
        )}
        <div style={{ fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>🎬</div>
        {hovered && (
          <div style={s.posterOverlay}>
            <button style={s.bookNowBtn}>Book Now</button>
          </div>
        )}
      </div>
      <div style={s.movieInfo}>
        <p style={s.movieTitle}>{movie.title}</p>
        <p style={s.movieGenre}>{movie.genre.join(" · ")}</p>
        <div style={s.movieMeta}>
          <span style={s.ratingBadge}>⭐ {movie.rating}</span>
          <span style={s.voteCount}>{movie.votes} votes</span>
        </div>
        <p style={s.movieDur}>{movie.duration} · {movie.language}</p>
      </div>
    </div>
  );
}

function ComingSoonCard({ movie }: { movie: Movie }) {
  return (
    <div style={s.csCard}>
      <div style={{ ...s.csPoster, background: movie.poster }}>
        <span style={{ fontSize: 36 }}>🎞</span>
      </div>
      <p style={s.csTitle}>{movie.title}</p>
      <p style={s.csDate}>🗓 {movie.releaseDate}</p>
      <p style={s.csLang}>{movie.language}</p>
      <button style={s.notifyBtn}>🔔 Notify Me</button>
    </div>
  );
}

function EventCard({ event }: { event: Event }) {
  return (
    <div style={s.eventCard}>
      <div style={{ ...s.eventImage, background: event.image }}>
        <span style={{ fontSize: 40 }}>{event.category === "Music" ? "🎵" : "🏏"}</span>
        <span style={s.eventCategory}>{event.category}</span>
      </div>
      <div style={s.eventInfo}>
        <p style={s.eventTitle}>{event.title}</p>
        <p style={s.eventVenue}>📍 {event.venue}</p>
        <p style={s.eventDate}>📅 {event.date}</p>
        <div style={s.eventFooter}>
          <span style={s.eventPrice}>{event.price}</span>
          <button style={s.eventBookBtn}>Book</button>
        </div>
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div style={{ display: "flex", gap: 16 }}>
      {[1, 2, 3, 4].map((i) => <div key={i} style={s.skeleton} />)}
    </div>
  );
}

function ErrorMsg({ msg }: { msg: string }) {
  return <p style={{ color: "#f87171", fontSize: 14 }}>⚠ {msg}</p>;
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s: Record<string, React.CSSProperties> = {
  scrollContainer: { minHeight: "100vh", overflowY: "auto", overflowX: "hidden", background: "#080810", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" },
  root: { position: "relative", maxWidth: 1200, margin: "0 auto", padding: "0 20px 60px" },

  blob1: { position: "fixed", top: -100, left: -100, width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)", filter: "blur(50px)", pointerEvents: "none", zIndex: 0 },
  blob2: { position: "fixed", bottom: -100, right: -80, width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(circle, rgba(56,189,248,0.15) 0%, transparent 70%)", filter: "blur(50px)", pointerEvents: "none", zIndex: 0 },
  blob3: { position: "fixed", top: "50%", right: "20%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(251,191,36,0.06) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none", zIndex: 0 },

  navbar: { position: "sticky", top: 0, zIndex: 100, display: "flex", alignItems: "center", gap: 16, padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,0.07)", background: "rgba(8,8,16,0.9)", backdropFilter: "blur(20px)", marginBottom: 8 },
  navLeft: { display: "flex", alignItems: "center", gap: 10, flexShrink: 0 },
  logoRing: { width: 38, height: 38, borderRadius: 10, background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", display: "flex", alignItems: "center", justifyContent: "center" },
  brandName: { fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px", background: "linear-gradient(135deg, #a78bfa, #38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  searchWrap: { flex: 1, display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 10, padding: "9px 14px" },
  searchIcon: { fontSize: 14, opacity: 0.5 },
  searchInput: { background: "none", border: "none", outline: "none", color: "#fff", fontSize: 14, width: "100%", fontFamily: "inherit" },
  cityBtn: { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "9px 14px", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" },
  cityDropdown: { position: "absolute", top: "calc(100% + 8px)", right: 0, background: "rgba(15,15,28,0.98)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: 8, minWidth: 150, zIndex: 200, boxShadow: "0 20px 60px rgba(0,0,0,0.6)" },
  cityOption: { display: "block", width: "100%", background: "none", border: "none", color: "rgba(255,255,255,0.7)", padding: "9px 14px", textAlign: "left", cursor: "pointer", borderRadius: 8, fontSize: 14, fontFamily: "inherit" },
  cityOptionActive: { background: "rgba(124,58,237,0.2)", color: "#a78bfa", fontWeight: 700 },
  signInBtn: { background: "linear-gradient(135deg,#7c3aed,#0ea5e9)", border: "none", borderRadius: 10, padding: "9px 20px", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", flexShrink: 0 },

  sectionTabs: { display: "flex", gap: 4, padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 28 },
  sectionTab: { background: "none", border: "1px solid transparent", color: "rgba(255,255,255,0.4)", fontSize: 14, fontWeight: 600, padding: "8px 18px", cursor: "pointer", borderRadius: 8, fontFamily: "inherit" },
  sectionTabActive: { background: "rgba(124,58,237,0.18)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.3)" },

  heroBanner: { display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(15,15,28,0.7)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 20, padding: "40px 48px", marginBottom: 32, backdropFilter: "blur(20px)", position: "relative", overflow: "hidden" },
  heroContent: { zIndex: 1 },
  heroBadge: { display: "inline-block", background: "rgba(251,191,36,0.15)", border: "1px solid rgba(251,191,36,0.3)", color: "#fbbf24", fontSize: 11, fontWeight: 800, letterSpacing: "1.5px", padding: "4px 12px", borderRadius: 20, marginBottom: 14 },
  heroTitle: { margin: "0 0 10px", fontSize: 42, fontWeight: 800, color: "#fff", letterSpacing: "-1px", lineHeight: 1.1 },
  heroMeta: { margin: "0 0 12px", fontSize: 14, color: "rgba(255,255,255,0.45)" },
  heroStars: { display: "flex", alignItems: "center", gap: 6, marginBottom: 24 },
  heroRating: { fontSize: 14, fontWeight: 700, color: "#fbbf24", marginLeft: 4 },
  heroBookBtn: { background: "linear-gradient(135deg,#7c3aed,#0ea5e9)", border: "none", borderRadius: 12, padding: "13px 32px", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", letterSpacing: "0.3px", boxShadow: "0 4px 24px rgba(124,58,237,0.5)" },
  heroVisual: { position: "relative", flexShrink: 0 },
  heroPosterGlow: { position: "absolute", inset: -20, borderRadius: "50%", background: "radial-gradient(circle, rgba(56,189,248,0.3), transparent 70%)", filter: "blur(20px)" },
  heroPoster: { width: 160, height: 210, borderRadius: 16, background: "linear-gradient(135deg,#2d1a00,#78450a,#fbbf24)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 20px 60px rgba(0,0,0,0.6)", position: "relative" },

  filterRow: { display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" },
  filterChip: { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 20, padding: "7px 16px", color: "rgba(255,255,255,0.5)", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  filterChipActive: { background: "rgba(124,58,237,0.2)", border: "1px solid rgba(167,139,250,0.4)", color: "#a78bfa" },

  section: { marginBottom: 48 },
  sectionHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  sectionTitle: { margin: 0, fontSize: 22, fontWeight: 800, color: "#fff", letterSpacing: "-0.4px" },
  seeAll: { background: "none", border: "none", color: "#a78bfa", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },

  movieGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 18 },
  movieCard: { background: "rgba(15,15,28,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, overflow: "hidden", cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" },
  movieCardHover: { transform: "translateY(-4px)", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" },
  moviePoster: { height: 220, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" },
  posterOverlay: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" },
  bookNowBtn: { background: "linear-gradient(135deg,#7c3aed,#0ea5e9)", border: "none", borderRadius: 8, padding: "9px 18px", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" },
  badge: { position: "absolute", top: 10, left: 10, fontSize: 10, fontWeight: 800, letterSpacing: "1px", padding: "3px 8px", borderRadius: 6 },
  badgeTrend: { background: "rgba(239,68,68,0.25)", border: "1px solid rgba(239,68,68,0.5)", color: "#f87171" },
  badgeNew: { background: "rgba(34,197,94,0.2)", border: "1px solid rgba(34,197,94,0.4)", color: "#4ade80" },
  badgeEx: { background: "rgba(251,191,36,0.2)", border: "1px solid rgba(251,191,36,0.4)", color: "#fbbf24" },
  movieInfo: { padding: "14px 12px" },
  movieTitle: { margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  movieGenre: { margin: "0 0 8px", fontSize: 11, color: "rgba(255,255,255,0.35)" },
  movieMeta: { display: "flex", alignItems: "center", gap: 8, marginBottom: 4 },
  ratingBadge: { background: "rgba(251,191,36,0.15)", border: "1px solid rgba(251,191,36,0.3)", color: "#fbbf24", fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 5 },
  voteCount: { fontSize: 11, color: "rgba(255,255,255,0.3)" },
  movieDur: { margin: 0, fontSize: 11, color: "rgba(255,255,255,0.3)" },

  movieGridScroll: { display: "flex", gap: 16, overflowX: "auto", paddingBottom: 8 },
  csCard: { flexShrink: 0, width: 160, background: "rgba(15,15,28,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, overflow: "hidden", cursor: "pointer" },
  csPoster: { height: 180, display: "flex", alignItems: "center", justifyContent: "center" },
  csTitle: { margin: "12px 12px 4px", fontSize: 13, fontWeight: 700, color: "#fff" },
  csDate: { margin: "0 12px 2px", fontSize: 11, color: "#a78bfa" },
  csLang: { margin: "0 12px 10px", fontSize: 11, color: "rgba(255,255,255,0.3)" },
  notifyBtn: { margin: "0 12px 14px", background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.3)", borderRadius: 7, padding: "6px 10px", color: "#a78bfa", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" },

  eventsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 18 },
  eventCard: { background: "rgba(15,15,28,0.8)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, overflow: "hidden", cursor: "pointer" },
  eventImage: { height: 150, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" },
  eventCategory: { position: "absolute", top: 12, right: 12, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 },
  eventInfo: { padding: "16px" },
  eventTitle: { margin: "0 0 6px", fontSize: 16, fontWeight: 700, color: "#fff" },
  eventVenue: { margin: "0 0 4px", fontSize: 12, color: "rgba(255,255,255,0.4)" },
  eventDate: { margin: "0 0 14px", fontSize: 12, color: "rgba(255,255,255,0.4)" },
  eventFooter: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  eventPrice: { fontSize: 14, fontWeight: 700, color: "#a78bfa" },
  eventBookBtn: { background: "linear-gradient(135deg,#7c3aed,#0ea5e9)", border: "none", borderRadius: 8, padding: "8px 20px", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" },

  skeleton: { width: 170, height: 280, borderRadius: 14, background: "linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)", flexShrink: 0 },

  footer: { borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 32, textAlign: "center" },
  footerBrand: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6, marginBottom: 12 },
  footerTagline: { fontSize: 13, color: "rgba(255,255,255,0.3)" },
  footerCopy: { margin: 0, fontSize: 12, color: "rgba(255,255,255,0.2)" },
};
