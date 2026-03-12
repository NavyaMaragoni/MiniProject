import { useState } from "react";
import React from "react";
import { router } from "expo-router"; // import router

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
}

interface Props {
  movie: Movie;
  styles: Record<string, React.CSSProperties>;
}

export default function MovieCard({ movie, styles: s }: Props) {
  const [hovered, setHovered] = useState(false);

  const goToSeatSelection = () => {
    router.push({
      pathname: "/pages/seatselection",
      params: {
        id: movie.id,
        title: movie.title,
        language: movie.language,
        duration: movie.duration,
      },
    });
  };

  return (
    <div
      style={{ ...s.movieCard, ...(hovered ? s.movieCardHover : {}) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={goToSeatSelection} // click handler
    >
      <div style={{ ...s.moviePoster, background: movie.poster }}>
        {movie.badge && (
          <span
            style={{
              ...s.badge,
              ...(movie.badge === "TRENDING"
                ? s.badgeTrend
                : movie.badge === "EXCLUSIVE"
                ? s.badgeEx
                : s.badgeNew),
            }}
          >
            {movie.badge}
          </span>
        )}
        <div
          style={{
            fontSize: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
          }}
        >
          🎬
        </div>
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
        <p style={s.movieDur}>
          {movie.duration} · {movie.language}
        </p>
      </div>
    </div>
  );
}