import React from "react";

interface Movie {
  id: string;
  title: string;
  language: string;
  poster: string;
  releaseDate?: string;
}

interface Props {
  movie: Movie;
  styles: Record<string, React.CSSProperties>; // pass s object
}

export default function ComingSoonCard({ movie, styles: s }: Props) {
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