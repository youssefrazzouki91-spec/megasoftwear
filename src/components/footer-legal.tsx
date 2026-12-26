import { infoLinks } from "@/lib/info-links";

export default function FooterLegal({ className = "" }: { className?: string }) {
  return (
    <nav className={`footer-legal ${className}`} aria-label="Politiques et contact">
      {infoLinks.map((link) => <a key={link.href} href={link.href}>{link.shortLabel}</a>)}
    </nav>
  );
}
