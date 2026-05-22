import Link from "next/link";
import { ArrowRight } from "lucide-react";

type ButtonProps = {
  href?: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "dark";
  className?: string;
};

export function Button({ href, children, variant = "primary", className = "" }: ButtonProps) {
  const style =
    variant === "primary"
      ? "bg-ink text-white hover:bg-reef"
      : variant === "dark"
        ? "bg-white text-ink hover:bg-lime"
        : "bg-white/70 text-ink ring-1 ring-ink/10 hover:bg-white";
  const content = (
    <span className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${style} ${className}`}>
      {children}
      <ArrowRight size={16} aria-hidden="true" />
    </span>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}
