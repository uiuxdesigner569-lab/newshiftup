import { useState } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import { useI18n } from "@/i18n";
import hopeTeam from "@/assets/clients/hope-team.png.asset.json";
import kitopiaLab from "@/assets/clients/kitopia-lab.png.asset.json";
import alAfdal from "@/assets/clients/al-afdal.png.asset.json";
import hE from "@/assets/clients/h-e.png.asset.json";
import ghoniem from "@/assets/clients/ghoniem.png.asset.json";
import sigmaAcademy from "@/assets/clients/sigma-academy.png.asset.json";
import perfectTechnology from "@/assets/clients/perfect-technology-new.png.asset.json";
import nishAcademy from "@/assets/clients/nish-academy.png.asset.json";
import sherbeniAcademy from "@/assets/clients/sherbeni-academy-new.png.asset.json";
import bigHeroRobotics from "@/assets/clients/big-hero-robotics.png.asset.json";
import bitWByte from "@/assets/clients/bit-w-byte.png.asset.json";
import ceoBusinessSchool from "@/assets/clients/ceo-business-school.png.asset.json";

type ClientLogo = {
  name: string;
  url: string;
  blend?: boolean;
  /** Visible artwork inside the file: left, top, right, bottom, then the file's width and height (px). */
  box: [number, number, number, number, number, number];
};

// The files carry very different amounts of empty margin, so each logo is cropped to its
// artwork and given the same visual weight (equal area), capped to the slot.
const MARK_AREA = 4.6; // em, side of the square a 1:1 logo fills
const MARK_MAX_W = 9.4;
const MARK_MAX_H = 5.2;

function markFrame([x0, y0, x1, y1, W, H]: ClientLogo["box"]) {
  const cw = x1 - x0, ch = y1 - y0, ratio = cw / ch;
  let w = MARK_AREA * Math.sqrt(ratio), h = MARK_AREA / Math.sqrt(ratio);
  const fit = Math.min(1, MARK_MAX_W / w, MARK_MAX_H / h);
  w *= fit; h *= fit;
  return {
    frame: { width: `${w}em`, height: `${h}em` },
    img: { width: `${(w * W) / cw}em`, height: `${(h * H) / ch}em`, left: `${(-x0 / cw) * w}em`, top: `${(-y0 / ch) * h}em` },
  };
}

const PARTNERS: ClientLogo[] = [
  { name: "Sherbeni Academy", url: sherbeniAcademy.url, box: [367, 581, 1342, 1608, 1697, 2400], blend: true },
  { name: "Big Hero Robotics", url: bigHeroRobotics.url, box: [411, 102, 1634, 1747, 2047, 2047], blend: true },
  { name: "Hope Team", url: hopeTeam.url, box: [442, 353, 2015, 1331, 2587, 1684] },
  { name: "Kitopia Lab", url: kitopiaLab.url, box: [8, 5, 372, 608, 376, 608] },
  { name: "Al Afdal, The Best Start", url: alAfdal.url, box: [0, 0, 372, 373, 372, 373] },
  { name: "H E", url: hE.url, box: [380, 331, 4658, 4467, 5016, 5016] },
  { name: "Ghoniem", url: ghoniem.url, box: [49, 222, 1814, 626, 1827, 861] },
  { name: "Sigma Academy", url: sigmaAcademy.url, box: [2, 0, 246, 299, 246, 300] },
  { name: "Perfect Technology", url: perfectTechnology.url, box: [100, 177, 945, 920, 1005, 1036] },
  { name: "NISH Academy", url: nishAcademy.url, box: [1, 12, 758, 332, 765, 358] },
  { name: "Bit W Byte", url: bitWByte.url, box: [1, 0, 1518, 1198, 1518, 1198] },
  { name: "CEO Business School", url: ceoBusinessSchool.url, box: [38, 50, 345, 362, 400, 400] },
];

function PartnerMark({ partner }: { partner: ClientLogo }) {
  const [failed, setFailed] = useState(false);

  if (!partner.url || failed) {
    return (
      <span className="flex h-20 w-36 items-center justify-center px-3 text-center text-xs font-semibold text-white/75 sm:h-24 sm:w-44">
        {partner.name}
      </span>
    );
  }

  const { frame, img } = markFrame(partner.box);

  return (
    <span className="flex h-20 w-36 shrink-0 items-center justify-center text-[12.5px] sm:h-24 sm:w-44 sm:text-[16px]">
      <span className="relative block shrink-0 overflow-hidden" style={frame}>
        <img
          src={partner.url}
          alt={`${partner.name} logo`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          style={img}
          className={`absolute max-w-none brightness-[1.2] contrast-[1.12] saturate-[1.08] transition-[filter] duration-150 group-hover:brightness-[1.35] motion-reduce:transition-none ${partner.blend ? "mix-blend-lighten" : ""}`}
        />
      </span>
    </span>
  );
}

function PartnerLane({ partners, duplicate = false }: { partners: ClientLogo[]; duplicate?: boolean }) {
  return (
    <div className="partners-marquee-lane flex shrink-0 items-center gap-4 pr-4" aria-hidden={duplicate}>
      {partners.map((partner) => (
        <div
          key={`${duplicate ? "duplicate-" : ""}${partner.name}`}
          className="group relative flex h-28 w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] transition-colors duration-200 hover:border-[#FF6B35]/60 hover:bg-white/[0.07] sm:h-32 sm:w-56"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <PartnerMark partner={partner} />
        </div>
      ))}
    </div>
  );
}

// Second row: same partners, starting halfway through, moving the other way.
const ROW_B = [...PARTNERS.slice(PARTNERS.length / 2), ...PARTNERS.slice(0, PARTNERS.length / 2)];

export function OurClientsSection() {
  const { t } = useI18n();

  return (
    <section
      id="partners"
      className="relative overflow-hidden bg-[#050505] py-16 md:py-24"
      data-testid="section-partners"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-white/10" />

      <div className="container mx-auto mb-12 px-6 md:mb-16 md:px-12 lg:px-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-end lg:gap-16">
          <SectionHeading
            eyebrow={t.headings.clients.eyebrow}
            lead={t.headings.clients.lead}
            accent={t.headings.clients.accent}
            supporting={t.headings.clients.supporting}
            size="md"
            className="max-w-3xl"
          />
        </div>
      </div>

      <div className="partners-marquee relative flex w-full flex-col gap-4 overflow-hidden" dir="ltr">
        <div className="partners-marquee-track flex w-max">
          <PartnerLane partners={PARTNERS} />
          <PartnerLane partners={PARTNERS} duplicate />
        </div>
        <div className="partners-marquee-track partners-marquee-track--reverse flex w-max" aria-hidden="true">
          <PartnerLane partners={ROW_B} duplicate />
          <PartnerLane partners={ROW_B} duplicate />
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#050505] to-transparent sm:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#050505] to-transparent sm:w-40" />
      </div>
    </section>
  );
}
