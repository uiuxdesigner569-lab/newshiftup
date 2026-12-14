import { Journey, type StickerArt } from "@/sections/home-new/Journey";
import { Process } from "@/sections/home-new/Process";
import { Faq, Showcase } from "@/sections/home-new/sections";
import { Partners, Services, Voices, Why } from "@/sections/home-new/more";
import { Shell } from "@/sections/home-new/Shell";

/**
 * The new home page. A light "sheet" (hero, the seven stages of how we build, services, work, why us,
 * partners, client voices, FAQ) sits inside a black frame and ends in a notch that drops into
 * the dark contact scene and the footer. The frame itself lives in Shell and is shared by every page.
 * All motion is GSAP (ScrollTrigger, SplitText, MorphSVG, CustomEase, ScrollTo) through useGSAP.
 */
export default function HomeNew({ stickers }: { stickers?: { start?: StickerArt; end?: StickerArt } }) {
  return (
    <Shell intro reach={8}>
      <Journey stickers={stickers} />
      {/* Promise and process, what we build, proof, why us, who trusts us, objections; the ask comes last. */}
      <Process />
      <Services />
      <Showcase />
      <Why />
      <Partners />
      <Voices />
      <Faq />
    </Shell>
  );
}
