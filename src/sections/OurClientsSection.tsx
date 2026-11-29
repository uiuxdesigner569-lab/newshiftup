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
};

const PARTNERS: ClientLogo[] = [
  { name: "Sherbeni Academy", url: sherbeniAcademy.url, blend: true },
  { name: "Big Hero Robotics", url: bigHeroRobotics.url, blend: true },
  { name: "Hope Team", url: hopeTeam.url },
  { name: "Kitopia Lab", url: kitopiaLab.url },
  { name: "Al Afdal, The Best Start", url: alAfdal.url },
  { name: "H E", url: hE.url },
  { name: "Ghoniem", url: ghoniem.url },
  { name: "Sigma Academy", url: sigmaAcademy.url },
  { name: "Perfect Technology", url: perfectTechnology.url },
  { name: "NISH Academy", url: nishAcademy.url },
  { name: "Bit W Byte", url: bitWByte.url },
  { name: "CEO Business School", url: ceoBusinessSchool.url },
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

  return (
    <span className="flex h-20 w-36 shrink-0 items-center justify-center px-3 sm:h-24 sm:w-44">
      <img
        src={partner.url}
        alt={`${partner.name} logo`}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`h-20 w-36 object-contain brightness-[1.2] contrast-[1.12] saturate-[1.08] transition-[filter] duration-150 group-hover:brightness-[1.35] motion-reduce:transition-none sm:h-24 sm:w-44 ${partner.blend ? "mix-blend-lighten" : ""}`}
      />
    </span>
  );
}

function PartnerLane({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div
      className="partners-marquee-lane flex shrink-0 items-center gap-6 pr-6"
      aria-hidden={duplicate}
    >
      {PARTNERS.map((partner) => (
        <div
          key={`${duplicate ? "duplicate-" : ""}${partner.name}`}
          className="group relative flex w-36 shrink-0 items-center justify-center sm:w-44"
        >
          <PartnerMark partner={partner} />
        </div>
      ))}
    </div>
  );
}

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

      <div
        className="partners-marquee relative w-full overflow-hidden border-y border-white/15 py-5"
        dir="ltr"
      >
        <div className="partners-marquee-track flex w-max">
          <PartnerLane />
          <PartnerLane duplicate />
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#050505] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#050505] to-transparent" />
      </div>
    </section>
  );
}
