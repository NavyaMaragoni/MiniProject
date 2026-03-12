import React from "react";

interface Props {
  msg: string;
  styles: Record<string, React.CSSProperties>;
}

export default function ErrorMsg({ msg, styles: s }: Props) {
  return <p style={{ color: "#f87171", fontSize: 14 }}>{`⚠ ${msg}`}</p>;
}