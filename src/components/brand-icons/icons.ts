/**
 * Shift Up icon set. Each icon is drawn on a 64-unit grid as:
 *  - base:   the body that gets volume and light,
 *  - detail: line marks drawn on top of the body,
 *  - flame:  an optional hot accent drawn behind the body.
 * The look (variant) is applied by `renderBrandIcon`, so every icon shares one visual system.
 */
export type BrandIconName =
  | "web" | "mobile" | "desktop" | "uiux" | "testing" | "consultancy" | "maintenance"
  | "ar" | "vr" | "ai" | "fingerprint" | "shield" | "partners" | "rocket" | "education" | "company";

type Geometry = { base: string; detail?: string; flame?: string };

export const BRAND_ICONS: Record<BrandIconName, Geometry> = {
  web: {
    base: '<circle cx="32" cy="32" r="21"/>',
    detail: '<ellipse cx="32" cy="32" rx="9" ry="21"/><path d="M13 32h38M15.5 22h33M15.5 42h33"/>',
  },
  mobile: {
    base: '<rect x="19" y="8" width="26" height="48" rx="7"/>',
    detail: '<rect x="23.5" y="14" width="17" height="31" rx="2.5"/><path d="M29 50.5h6"/>',
  },
  desktop: {
    base: '<rect x="8" y="11" width="48" height="33" rx="5"/><path d="M27 44h10l1.5 6.5h-13z"/><rect x="20" y="51" width="24" height="4.5" rx="2.25"/>',
    detail: '<rect x="13.5" y="16.5" width="37" height="22" rx="2"/>',
  },
  uiux: {
    base: '<path d="M23 9h18l7 19-16 28-16-28z"/>',
    detail: '<path d="M32 33v15"/><circle cx="32" cy="28.5" r="4"/><path d="M23 15h18"/>',
  },
  testing: {
    base: '<path d="M26 8h12v17l13 23a5 5 0 0 1-4.4 7.5H17.4A5 5 0 0 1 13 48l13-23z"/>',
    detail: '<path d="M22 8h20"/><path d="M24 42l5.5 5.5L41 36"/>',
  },
  consultancy: {
    base: '<path d="M32 6a17 17 0 0 0-10 30.8c2 1.5 3 3.6 3 6.2h14c0-2.6 1-4.7 3-6.2A17 17 0 0 0 32 6z"/><rect x="24.5" y="45" width="15" height="5" rx="2.5"/><path d="M27 52h10l-2.5 5h-5z"/>',
    detail: '<path d="M27 26l5 5 5-5M32 31v10"/>',
  },
  maintenance: {
    base: '<path d="M49.9 25.6 L50.6 28.2 L55.8 28.7 L55.8 35.3 L50.6 35.8 L49.2 40.1 L47.8 42.5 L51.2 46.4 L46.4 51.2 L42.5 47.8 L38.4 49.9 L35.8 50.6 L35.3 55.8 L28.7 55.8 L28.2 50.6 L23.9 49.2 L21.5 47.8 L17.6 51.2 L12.8 46.4 L16.2 42.5 L14.1 38.4 L13.4 35.8 L8.2 35.3 L8.2 28.7 L13.4 28.2 L14.8 23.9 L16.2 21.5 L12.8 17.6 L17.6 12.8 L21.5 16.2 L25.6 14.1 L28.2 13.4 L28.7 8.2 L35.3 8.2 L35.8 13.4 L40.1 14.8 L42.5 16.2 L46.4 12.8 L51.2 17.6 L47.8 21.5z"/>',
    detail: '<circle cx="32" cy="32" r="7.5"/>',
  },
  ar: {
    base: '<rect x="6" y="23" width="23" height="18" rx="8"/><rect x="35" y="23" width="23" height="18" rx="8"/><path d="M29 28h6v4h-6z"/>',
    detail: '<path d="M12 29.5l5-3.5M41 29.5l5-3.5"/><path d="M8 14h-3v4M56 14h3v4M8 50H5v-4M56 50h3v-4"/>',
  },
  vr: {
    base: '<path d="M10 21a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v17a6 6 0 0 1-6 6h-8l-4-6h-8l-4 6h-8a6 6 0 0 1-6-6z"/>',
    detail: '<rect x="15.5" y="21.5" width="13" height="10" rx="4"/><rect x="35.5" y="21.5" width="13" height="10" rx="4"/><path d="M10 29H5M59 29h-5"/>',
  },
  ai: {
    base: '<rect x="16" y="16" width="32" height="32" rx="8"/>',
    detail: '<path d="M32 23c1 5.5 3.5 8 9 9-5.5 1-8 3.5-9 9-1-5.5-3.5-8-9-9 5.5-1 8-3.5 9-9z"/><path d="M24 9v5M32 9v5M40 9v5M24 50v5M32 50v5M40 50v5M9 24h5M9 32h5M9 40h5M50 24h5M50 32h5M50 40h5"/>',
  },
  fingerprint: {
    base: '<circle cx="32" cy="32" r="23"/>',
    detail: '<path d="M19 30c1.6-7.4 6.6-12 13-12s11.4 4.6 13 12"/><path d="M23 41c-.6-2-1-4-1-6 0-6 4.5-10 10-10s10 4 10 10c0 2.6-.3 5-1 7"/><path d="M28 47c-.6-3.4-1-7-1-11a5 5 0 0 1 10 0c0 5-.8 9-2.4 13"/><path d="M32 36c0 4.4-.5 8.4-1.6 12"/>',
  },
  shield: {
    base: '<path d="M32 6l21 7.5v15.5c0 13.5-8.8 22.4-21 28-12.2-5.6-21-14.5-21-28V13.5z"/>',
    detail: '<path d="M22.5 31.5l6.5 6.5L42 25"/>',
  },
  partners: {
    base: '<circle cx="23" cy="21" r="9"/><circle cx="42.5" cy="23.5" r="7.5"/><path d="M7 54c0-10 7-17 16-17s16 7 16 17z"/><path d="M40.6 39.4c1.3-.9 2.8-1.4 4.4-1.4 7 0 12 6.5 12 16H43c0-6.2-.8-11.2-2.4-14.6z"/>',
  },
  rocket: {
    base: '<path d="M32 7c9 7 13 17 13 28v9H19v-9c0-11 4-21 13-28z"/><path d="M19 33l-7 9v8l7-4zM45 33l7 9v8l-7-4z"/>',
    detail: '<circle cx="32" cy="26" r="5"/>',
    flame: '<path d="M26 47h12c0 6-3 10-6 13-3-3-6-7-6-13z"/>',
  },
  education: {
    base: '<path d="M32 11L5 23.5 32 36l27-12.5z"/><path d="M16 30v11c0 4.5 7.2 8.5 16 8.5s16-4 16-8.5V30l-16 7.4z"/>',
    detail: '<path d="M54 26v14"/><circle cx="54" cy="43" r="2.2"/>',
  },
  company: {
    base: '<path d="M12 57V14a5 5 0 0 1 5-5h20a5 5 0 0 1 5 5v8h7a5 5 0 0 1 5 5v30z"/>',
    detail: '<path d="M20 18h4M30 18h4M20 26h4M30 26h4M20 34h4M30 34h4M47 32h1M47 40h1M27 57v-10h6v10"/>',
  },
};

export type BrandIconVariant = "glass" | "clay" | "layered" | "puffy" | "line";

/** Returns the inner markup of a 64x64 SVG. `uid` keeps gradient ids unique on the page. */
export function renderBrandIcon(name: BrandIconName, variant: BrandIconVariant, uid: string): string {
  const ic = BRAND_ICONS[name];
  const i = uid.replace(/[^a-zA-Z0-9_-]/g, "");
  const detail = ic.detail ?? "";
  const flame = ic.flame
    ? `<defs><linearGradient id="fl${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC11E"/><stop offset="1" stop-color="#F15533" stop-opacity=".15"/></linearGradient></defs><g fill="url(#fl${i})">${ic.flame}</g>`
    : "";
  const lines = (stroke: string, w = 2.6, extra = "") =>
    detail ? `<g fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}>${detail}</g>` : "";

  if (variant === "glass") {
    return `<defs>
<linearGradient id="ga${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC11E"/><stop offset=".55" stop-color="#F56730"/><stop offset="1" stop-color="#722761"/></linearGradient>
<linearGradient id="gg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>
<filter id="bl${i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2"/></filter>
<clipPath id="cl${i}">${ic.base}</clipPath></defs>${flame}
<circle cx="41" cy="25" r="15" fill="url(#ga${i})"/>
<g clip-path="url(#cl${i})"><circle cx="41" cy="25" r="15" fill="url(#ga${i})" filter="url(#bl${i})"/></g>
<g fill="url(#gg${i})" stroke="#fff" stroke-opacity=".45" stroke-width="1">${ic.base}</g>${lines("#fff")}`;
  }

  if (variant === "layered") {
    let slab = "";
    for (let k = 5; k >= 1; k--) slab += `<g transform="translate(${k * 0.55} ${k * 0.9})" fill="${k > 2 ? "#2B164C" : "#3A1A53"}">${ic.base}</g>`;
    return `<defs>
<linearGradient id="fc${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9A5CE0"/><stop offset="1" stop-color="#5A2489"/></linearGradient>
<linearGradient id="dt${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC11E"/><stop offset="1" stop-color="#F15533"/></linearGradient></defs>
<g transform="translate(-1.5 -2.5)">${flame}${slab}<g fill="url(#fc${i})" stroke="#C9A6FF" stroke-opacity=".55" stroke-width=".9">${ic.base}</g>${lines(`url(#dt${i})`, 2.8)}</g>`;
  }

  if (variant === "line") {
    // Flat outline icon: one stroke weight, a faint tint inside the body, no lighting.
    const stroke = `stroke="#FF6B35" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;
    return `<g fill="#FF6B35" fill-opacity=".1" ${stroke}>${ic.base}${ic.flame ?? ""}</g>${
      detail ? `<g fill="none" ${stroke}>${detail}</g>` : ""
    }`;
  }

  if (variant === "puffy") {
    // Inflated body: lit from the top, a soft rim of shade along the bottom, a gloss spot,
    // and the marks raised on top in the brand's warm gradient.
    return `<defs>
<linearGradient id="pb${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A46BF0"/><stop offset=".55" stop-color="#6B33B8"/><stop offset="1" stop-color="#3E1A78"/></linearGradient>
<linearGradient id="pd${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD46A"/><stop offset=".5" stop-color="#FF8A3D"/><stop offset="1" stop-color="#F15533"/></linearGradient>
<filter id="pz${i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
<filter id="ps${i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.4"/></filter>
<clipPath id="pc${i}">${ic.base}</clipPath>
<mask id="mb${i}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="84" height="84"><rect x="-10" y="-10" width="84" height="84" fill="#fff"/><g fill="#000" transform="translate(0 -3)" filter="url(#pz${i})">${ic.base}</g></mask>
<mask id="mt${i}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="84" height="84"><rect x="-10" y="-10" width="84" height="84" fill="#fff"/><g fill="#000" transform="translate(0 2.2)" filter="url(#pz${i})">${ic.base}</g></mask></defs>
<g fill="#4A1F8A" opacity=".55" transform="translate(0 4)" filter="url(#ps${i})">${ic.base}</g>${flame}
<g fill="url(#pb${i})">${ic.base}</g>
<g clip-path="url(#pc${i})">
<rect x="-10" y="-10" width="84" height="84" fill="#24093F" opacity=".75" mask="url(#mb${i})"/>
<rect x="-10" y="-10" width="84" height="84" fill="#fff" opacity=".55" mask="url(#mt${i})"/>
<ellipse cx="22" cy="17" rx="13" ry="7" fill="#fff" opacity=".28" transform="rotate(-24 22 17)" filter="url(#pz${i})"/></g>
${lines("#2A0C4A", 3.6, ' stroke-opacity=".5" transform="translate(0 1.4)"')}${lines(`url(#pd${i})`, 3.4)}${lines("#FFF6E0", 1, ' stroke-opacity=".55" transform="translate(-.4 -.7)"')}`;
  }

  // clay
  return `<defs>
<radialGradient id="rb${i}" cx=".32" cy=".25" r=".9"><stop offset="0" stop-color="#FFC66B"/><stop offset=".45" stop-color="#F56730"/><stop offset="1" stop-color="#8E2E4E"/></radialGradient>
<linearGradient id="hl${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="sh${i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter>
<clipPath id="cb${i}">${ic.base}</clipPath></defs>
<ellipse cx="34" cy="60" rx="18" ry="2.6" fill="#000" opacity=".7" filter="url(#sh${i})"/>${flame}
<g fill="url(#rb${i})">${ic.base}</g>
<g clip-path="url(#cb${i})"><g fill="url(#hl${i})" transform="translate(0 -1)">${ic.base}</g></g>
${lines("#2B164C", 2.8, ' stroke-opacity=".45" transform="translate(0 1.2)"')}${lines("#FFF3E6")}`;
}
