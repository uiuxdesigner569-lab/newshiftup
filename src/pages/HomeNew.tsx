import { Journey, type StickerArt } from "@/sections/home-new/Journey";
import { readJourney } from "@/sections/home-new/Rigs";
import { Faq, Showcase } from "@/sections/home-new/sections";
import { Partners, Services, Voices, Why } from "@/sections/home-new/more";
import { Shell } from "@/sections/home-new/Shell";

/**
 * The new home page. A light "sheet" (hero and the seven-stage journey, services, work, why us,
 * partners, client voices, FAQ) sits inside a black frame and ends in a notch that drops into
 * the dark contact scene and the footer. The frame itself lives in Shell and is shared by every page.
 * All motion is GSAP (ScrollTrigger, SplitText, MorphSVG, CustomEase, ScrollTo) through useGSAP.
 */
export default function HomeNew({ stickers }: { stickers?: { start?: StickerArt; end?: StickerArt } }) {
  return (
    <Shell intro reach={8}>
      <Journey stickers={stickers} look={readJourney()} />
      {/* Promise and process, what we build, proof, why us, who trusts us, objections; the ask comes last. */}
      {/* Whatever follows the journey rises over its last third of a screen, while the dial is leaving. */}
      <div className="relative z-20 -mt-[34vh]"><Services /></div>
      <Showcase />
      <Why />
      <Partners />
      <Voices />
      <Faq />
    </Shell>
  );
}
