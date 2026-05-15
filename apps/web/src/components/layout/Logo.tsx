import { Link } from "react-router-dom";

interface LogoProps {
  href?: string;
  anchor?: boolean;
}

export function Logo({ href = "/", anchor }: LogoProps) {
  if (anchor) {
    return (
      <a href={href} className="text-lg font-semibold tracking-tight hover:opacity-90">
        Intervue <span className="text-accent">AI</span>
      </a>
    );
  }
  return (
    <Link to={href} className="text-lg font-semibold tracking-tight hover:opacity-90">
      Intervue <span className="text-accent">AI</span>
    </Link>
  );
}
