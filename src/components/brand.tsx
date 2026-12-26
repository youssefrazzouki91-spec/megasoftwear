type BrandProps = {
  light?: boolean;
  href?: string;
};

export default function Brand({ light = false, href = "/" }: BrandProps) {
  return (
    <a className={`brand ${light ? "brand-light" : ""}`} href={href} aria-label="Megasoftwear — accueil">
      <span className="brand-symbol" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 22V10L16 20L27 10V22" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="5.5" r="1.7" fill="currentColor" />
        </svg>
      </span>
      <span className="brand-word"><span className="brand-mega">mega</span><span className="brand-softwear">softwear</span></span>
    </a>
  );
}
