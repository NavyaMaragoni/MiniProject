import React from "react";

interface Props {
  styles: Record<string, React.CSSProperties>;
}

export default function SkeletonRow({ styles: s }: Props) {
  return (
    <div style={{ display: "flex", gap: 16 }}>
      {[1,2,3,4].map((i) => <div key={i} style={s.skeleton} />)}
    </div>
  );
}