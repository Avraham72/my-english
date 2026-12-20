import type { ReactNode } from "react";

export function TopBar({ title, onBack, end }: { title: string; onBack?: () => void; end?: ReactNode }) {
  return (
    <div className="topbar">
      {onBack && <button className="back" onClick={onBack} aria-label="חזרה">→</button>}
      <h1>{title}</h1>
      {end && <div className="topbar-end">{end}</div>}
    </div>
  );
}

export const Stars = ({ n }: { n: number }) => <>{"⭐".repeat(n)}{"☆".repeat(3 - n)}</>;
