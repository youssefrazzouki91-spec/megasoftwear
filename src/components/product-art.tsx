import type { CSSProperties } from "react";
import type { Product } from "@/lib/catalog";

type Art = { code: string; brand: string; start: string; end: string; accent: string; tile: string };

const artwork: Record<string, Art> = {
  "autodesk-autocad": { code: "A", brand: "AUTODESK", start: "#173b4e", end: "#298e94", accent: "#b6fcf1", tile: "#17485a" },
  "autodesk-revit": { code: "R", brand: "AUTODESK", start: "#173463", end: "#538cce", accent: "#c6edff", tile: "#1b4b78" },
  "autodesk-3ds-max": { code: "3ds", brand: "AUTODESK", start: "#064746", end: "#32a59b", accent: "#b8fff1", tile: "#07514f" },
  "autodesk-maya": { code: "M", brand: "AUTODESK", start: "#063e4b", end: "#1f999b", accent: "#b7fbef", tile: "#084c58" },
  "autodesk-fusion": { code: "F", brand: "AUTODESK", start: "#654013", end: "#ed9a42", accent: "#fff1c7", tile: "#915514" },
  "autodesk-civil-3d": { code: "C3D", brand: "AUTODESK", start: "#213e67", end: "#64a1c8", accent: "#ddf4ff", tile: "#24517d" },
  "adobe-acrobat-pro": { code: "Ac", brand: "ADOBE", start: "#5f1b28", end: "#d84e59", accent: "#fff0ee", tile: "#9b2637" },
  "adobe-acrobat-standard": { code: "Ac", brand: "ADOBE", start: "#732634", end: "#e2786b", accent: "#fff2ed", tile: "#a93746" },
  "adobe-photoshop": { code: "Ps", brand: "ADOBE", start: "#071b35", end: "#1876ac", accent: "#8addff", tile: "#052c50" },
  "adobe-illustrator": { code: "Ai", brand: "ADOBE", start: "#4a2313", end: "#d67a36", accent: "#ffd2a0", tile: "#59300c" },
  "adobe-creative-cloud": { code: "CC", brand: "ADOBE", start: "#65243f", end: "#bc586c", accent: "#fff2f5", tile: "#922d4a" },
  "adobe-premiere-pro": { code: "Pr", brand: "ADOBE", start: "#25204e", end: "#7768c7", accent: "#d8caff", tile: "#30285f" },
  "adobe-after-effects": { code: "Ae", brand: "ADOBE", start: "#272255", end: "#6b78d1", accent: "#d6d8ff", tile: "#303066" },
  "adobe-lightroom": { code: "Lr", brand: "ADOBE", start: "#092949", end: "#2689bd", accent: "#b2e8ff", tile: "#06395f" },
  "adobe-lightroom-classic": { code: "LrC", brand: "ADOBE", start: "#163359", end: "#3d92b7", accent: "#c4edff", tile: "#104065" },
  "adobe-indesign": { code: "Id", brand: "ADOBE", start: "#51203b", end: "#c45b8b", accent: "#ffd2e8", tile: "#681a44" },
  "adobe-audition": { code: "Au", brand: "ADOBE", start: "#123b3b", end: "#299c88", accent: "#c0ffe7", tile: "#0c4a3e" },
  "adobe-animate": { code: "An", brand: "ADOBE", start: "#5c2036", end: "#d75b79", accent: "#ffd4df", tile: "#701833" },
  "adobe-dreamweaver": { code: "Dw", brand: "ADOBE", start: "#1c3d2b", end: "#61a66c", accent: "#d0ffd5", tile: "#204d2e" },
  "adobe-express": { code: "Ex", brand: "ADOBE", start: "#3b285d", end: "#a570c0", accent: "#f3d6ff", tile: "#533879" },
  "adobe-firefly": { code: "Ff", brand: "ADOBE", start: "#6a2f45", end: "#ee8877", accent: "#fff0d9", tile: "#9a4253" },
  "adobe-character-animator": { code: "Ch", brand: "ADOBE", start: "#42375e", end: "#a286bb", accent: "#f4ddff", tile: "#58446d" },
  "adobe-incopy": { code: "Ic", brand: "ADOBE", start: "#4c263b", end: "#bd6c8f", accent: "#ffdce9", tile: "#6a294a" },
  "adobe-photoshop-elements": { code: "Ps", brand: "ADOBE", start: "#163b57", end: "#5aa4bc", accent: "#d8f8ff", tile: "#17516b" },
  "adobe-premiere-elements": { code: "Pr", brand: "ADOBE", start: "#342858", end: "#8a71c5", accent: "#eadcff", tile: "#493371" },
  "adobe-substance": { code: "3D", brand: "ADOBE", start: "#413a24", end: "#a99d56", accent: "#faffc2", tile: "#57512b" },
  "microsoft-office": { code: "O", brand: "MICROSOFT", start: "#743a28", end: "#e48a62", accent: "#fff0df", tile: "#a44c31" },
  "microsoft-365": { code: "M", brand: "MICROSOFT", start: "#303968", end: "#738dc3", accent: "#e4edff", tile: "#404f8b" },
  "windows-11-pro": { code: "W", brand: "MICROSOFT", start: "#1d4a78", end: "#4ea8d4", accent: "#d8f4ff", tile: "#1e6191" },
  "sketchup-pro": { code: "S", brand: "SKETCHUP", start: "#692d35", end: "#d66e68", accent: "#fff0ec", tile: "#933b43" },
};

export default function ProductArt({ product, compact = false }: { product: Product; compact?: boolean }) {
  const art = artwork[product.id];
  if (product.image.startsWith("/api/media/") || !art) {
    return <img className="product-custom-image" src={product.image} alt={compact ? "" : `Aperçu de ${product.name}`} loading={compact ? "lazy" : "eager"} />;
  }

  const style = {
    "--art-start": art.start,
    "--art-end": art.end,
    "--art-accent": art.accent,
    "--art-tile": art.tile,
  } as CSSProperties;

  return (
    <div className={`software-art ${compact ? "software-art-compact" : ""}`} style={style} role="img" aria-label={compact ? undefined : `Visuel de ${product.name}`}>
      <span className="software-art-grid" aria-hidden="true" />
      <span className="software-art-orbit software-art-orbit-one" aria-hidden="true" />
      <span className="software-art-orbit software-art-orbit-two" aria-hidden="true" />
      {!compact && <span className="software-art-brand">{art.brand} <i>/</i> DIGITAL SOFTWARE</span>}
      <span className={`software-art-icon ${art.code.length > 2 ? "software-art-icon-long" : ""}`}>{art.code}</span>
      {!compact && <span className="software-art-name">{product.name.replace(/^(Adobe|Autodesk|Microsoft)\s/, "")}</span>}
    </div>
  );
}
