import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useI18n } from "@/i18n";
import { Pill } from "@/sections/home-new/Shell";
import { ORANGE, PURPLE, YELLOW, gsap, pad2, prefersReduced, useGSAP } from "@/sections/home-new/shared";
import { BACKDROP, Face, PEOPLE, Photo, type Craft, type L, type Person } from "./people";

/**
 * Eight more ideas for the Team page. Unlike looks 1 to 5 they are not about the project stages: each one is
 * a different way to meet the same thirteen people.
 *   6 Index      a list of names in big type; the portrait follows the pointer
 *   7 Match      say what you are building and see who would be on it
 *   8 Deck       one person at a time, as a deck of cards to flip through
 *   9 Parade     two rows of portraits that never stop moving
 *  10 Mosaic     a bento grid of portraits and a few numbers
 *  11 Stickers   the team as a sticker sheet you can drag around
 *  12 Slices     thirteen narrow slices; the one you point at opens
 *  13 Photo      everyone in one group photo, with a caption that names them
 */

const peopleAr = (n: number) => (n === 1 ? "شخص واحد" : n === 2 ? "شخصان" : n <= 10 ? `${n} أشخاص` : `${n} شخصًا`);

const WORDS = {
  en: {
    ledes: [
      "Every name on the team. Point at one to meet the person behind it.",
      "Tell us what you are building and see who would be on it.",
      "One person at a time. Flip through the deck.",
      "The whole team, and it never stands still.",
      "The people, the roles and the stages that make one team.",
      "The team as a sticker sheet. Go on, move them around.",
      "One slice per person. Point at a slice to open it.",
      "Everyone in one frame. Point at someone to see who they are.",
    ],
    ask: "What are you building?", needs: ["A website", "A mobile app", "An AI feature", "A UI/UX design", "A full platform"],
    onIt: (n: number) => (n === 1 ? "1 person" : `${n} people`), would: "would be on it.", rest: "Also on the team",
    prev: "Previous person", next: "Next person", pause: "Pause", play: "Play",
    people: "people", roles: "roles", stages: "stages on every project",
    sheet: "Sticker sheet", pieces: (n: number) => `${n} pcs`, tidy: "Tidy up", drag: "Drag a sticker",
    rows: ["Back row", "Middle row", "Front row"], side: "left to right",
  },
  ar: {
    ledes: [
      "كل أسماء الفريق. أشِر إلى اسم لتتعرّف على صاحبه.",
      "أخبرنا ماذا تبني، وسنريك من سيعمل عليه.",
      "شخص واحد في كل مرة. قلّب البطاقات.",
      "الفريق كله، ولا يتوقف عن الحركة.",
      "الأشخاص والأدوار والمراحل التي تصنع فريقًا واحدًا.",
      "الفريق على هيئة ملصقات. هيا، حرّكها كما تشاء.",
      "شريحة لكل شخص. أشِر إلى شريحة لتفتحها.",
      "الجميع في صورة واحدة. أشِر إلى أي شخص لتعرف من هو.",
    ],
    ask: "ماذا تبني؟", needs: ["موقع إلكتروني", "تطبيق موبايل", "خاصية ذكاء اصطناعي", "تصميم واجهات", "منصّة كاملة"],
    onIt: peopleAr, would: "سيعملون عليه.", rest: "وأيضًا في الفريق",
    prev: "الشخص السابق", next: "الشخص التالي", pause: "إيقاف", play: "تشغيل",
    people: "شخصًا", roles: "أدوار", stages: "مراحل في كل مشروع",
    sheet: "ورقة ملصقات", pieces: (n: number) => `${n} قطعة`, tidy: "رتّبها", drag: "اسحب أي ملصق",
    rows: ["الصف الخلفي", "الصف الأوسط", "الصف الأمامي"], side: "من اليمين إلى اليسار",
  },
};

export const IDEA_LEDES = { en: WORDS.en.ledes, ar: WORDS.ar.ledes };

function useWords() {
  const { t, lang, isRTL } = useI18n();
  const ar = lang === "ar";
  return { w: WORDS[ar ? "ar" : "en"], say: (l: L) => l[ar ? "ar" : "en"], stages: t.engine.stages, isRTL };
}

export const IDEAS_CSS = `
@keyframes tm-up{from{opacity:0;transform:translateY(.35em)}to{opacity:1;transform:none}}
.nc .tm-up{animation:tm-up .55s cubic-bezier(.2,.8,.2,1) both}
@keyframes tm-mq{to{transform:translateX(-50%)}}
.nc .tm-mq{display:flex;width:max-content;animation:tm-mq var(--d,70s) linear infinite}
.nc .tm-mq[data-rev]{animation-direction:reverse}
.nc .tm-mqs[data-paused] .tm-mq,.nc .tm-mqrow:hover .tm-mq,.nc .tm-mqrow:focus-within .tm-mq{animation-play-state:paused}
.nc .tm-stk{rotate:var(--rot);transition:translate .55s cubic-bezier(.2,.8,.2,1),scale .2s ease-out;cursor:grab;touch-action:pan-y}
.nc .tm-stk[data-drag]{transition:scale .2s ease-out;scale:1.07;cursor:grabbing}
@media (prefers-reduced-motion:reduce){.nc .tm-up{animation:none}.nc .tm-mq{animation:none}.nc .tm-mqrow{overflow-x:auto}.nc .tm-stk{transition:none}}
`;

const HAIR: CSSProperties = { borderColor: "var(--nc-hair)" };
const WRAP = "relative z-10 px-5 pb-24 pt-10 md:px-12 md:pb-36 md:pt-14";
const LINE = "#17130f";

/** A name and role on a small paper label, for sitting on top of a portrait. */
function Label({ person, big = false, className = "" }: { person: Person; big?: boolean; className?: string }) {
  const { say } = useWords();
  return (
    <span className={`block rounded-2xl bg-white px-3 py-2 text-start text-black ${className}`}>
      <span className={`block font-semibold leading-tight ${big ? "text-[17px] md:text-[22px]" : "text-[13px] md:text-[14px]"}`}>{say(person.name)}</span>
      <span className="nc-mono mt-1 block text-[9px] uppercase leading-none text-black/60 md:text-[10px]">{say(person.role)}</span>
    </span>
  );
}

function Arrow({ flip = false }: { flip?: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-5 w-5 ${flip ? "-scale-x-100" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}

/* ───────────────────────── 6 · Index ───────────────────────── */

export function Index() {
  const { say, isRTL } = useWords();
  const [who, setWho] = useState<number | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  // The portrait trails the pointer and leans into the direction it is moving.
  useGSAP(() => {
    const el = card.current, box = host.current;
    if (!el || !box) return;
    gsap.set(el, { xPercent: -50, yPercent: -50 });
    const still = prefersReduced();
    const x = gsap.quickTo(el, "x", { duration: still ? 0 : 0.55, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: still ? 0 : 0.55, ease: "power3" });
    const lean = gsap.quickTo(el, "rotation", { duration: 0.7, ease: "power3" });
    let last = 0;
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      x(gsap.utils.clamp(150, r.width - 150, e.clientX - r.left + (isRTL ? -230 : 230)));
      y(e.clientY - r.top);
      if (!still) lean(gsap.utils.clamp(-9, 9, (e.clientX - last) * 0.5));
      last = e.clientX;
    };
    box.addEventListener("pointermove", move);
    return () => box.removeEventListener("pointermove", move);
  }, { dependencies: [isRTL] });

  return (
    <section className={WRAP}>
      <div ref={host} className="relative mx-auto max-w-[1500px]">
        <ol onPointerLeave={() => setWho(null)} className="border-b" style={HAIR}>
          {PEOPLE.map((p, i) => (
            <li key={p.id} data-row="" onPointerEnter={(e) => e.pointerType === "mouse" && setWho(i)} className={`grid grid-cols-[auto_auto_1fr] items-center gap-x-3 border-t py-3 transition-opacity duration-300 md:grid-cols-[3.5rem_auto_1fr_auto] md:gap-x-6 md:py-4 ${who !== null && who !== i ? "opacity-25!" : ""}`} style={HAIR}>
              <span dir="ltr" className="nc-mono text-[11px] text-black/45">{pad2(i + 1)}</span>
              <Photo person={p} round className="w-11 md:w-14" />
              <div className="min-w-0">
                <h2 className={`nc-tight text-[clamp(1.7rem,5.6vw,5.4rem)] font-medium leading-[1.05] transition-[padding] duration-300 ${who === i ? "md:ps-5" : ""}`}>{say(p.name)}</h2>
                <p className="nc-mono mt-1.5 text-[10px] uppercase text-black/55 md:hidden">{say(p.role)}</p>
              </div>
              <p className="nc-mono hidden text-[11px] uppercase text-black/60 md:block">{say(p.role)}</p>
            </li>
          ))}
        </ol>
        <div ref={card} aria-hidden="true" className={`nc-keep pointer-events-none absolute left-0 top-0 z-20 hidden aspect-[4/5] w-[min(24vw,320px)] overflow-hidden rounded-[28px] shadow-[0_30px_60px_-24px_rgba(0,0,0,.55)] transition-[opacity,scale] duration-300 md:block ${who === null ? "scale-75 opacity-0" : "scale-100 opacity-100"}`} style={{ background: BACKDROP }}>
          {PEOPLE.map((p, i) => <Face key={p.id} person={p} className={`absolute inset-x-0 bottom-0 w-full transition-opacity duration-200 ${who === i ? "opacity-100" : "opacity-0"}`} />)}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 7 · Match ───────────────────────── */

// Which crafts each kind of project needs. A first guess, to be confirmed with the team.
const NEEDS: Craft[][] = [
  ["lead", "design", "frontend", "fullstack", "quality"],
  ["lead", "design", "mobile", "fullstack", "quality"],
  ["lead", "ai", "fullstack", "quality"],
  ["lead", "design"],
  ["lead", "design", "frontend", "fullstack", "mobile", "ai", "quality"],
];

export function Match() {
  const { w, say } = useWords();
  const [need, setNeed] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const on = PEOPLE.filter((p) => NEEDS[need].includes(p.craft));
  const off = PEOPLE.filter((p) => !NEEDS[need].includes(p.craft));

  useGSAP(() => {
    if (prefersReduced()) return;
    gsap.fromTo("[data-m]", { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.035, overwrite: true });
  }, { scope: board, dependencies: [need] });

  return (
    <section className={WRAP}>
      <div className="mx-auto grid max-w-[1500px] gap-x-12 gap-y-10 lg:grid-cols-12">
        <div data-in="" className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="nc-mono text-[11px] uppercase text-black/55">{w.ask}</p>
            <div role="radiogroup" aria-label={w.ask} className="mt-4 flex flex-col items-start">
              {w.needs.map((label, i) => (
                <button key={label} type="button" role="radio" aria-checked={i === need} onClick={() => setNeed(i)} className={`nc-tight flex min-h-11 cursor-pointer items-center gap-3 py-1 text-start text-[clamp(1.9rem,4.2vw,4rem)] font-medium leading-[1.12] transition-colors duration-200 ${i === need ? "text-black" : "text-black/25 hover:text-black/60"}`}>
                  <span aria-hidden="true" className={`nc-keep h-[0.32em] w-[0.32em] shrink-0 rounded-full transition-[scale] duration-300 ${i === need ? "scale-100" : "scale-0"}`} style={{ background: ORANGE }} />
                  {label}
                </button>
              ))}
            </div>
            <p aria-live="polite" className="nc-tight mt-7 text-[clamp(1.3rem,2.2vw,2rem)] font-medium leading-snug"><Pill color={ORANGE}>{w.onIt(on.length)}</Pill> {w.would}</p>
          </div>
        </div>
        <div ref={board} data-in="" className="lg:col-span-7">
          <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:gap-x-5 md:gap-y-8">
            {on.map((p) => (
              <li key={p.id} data-m="">
                <div className="nc-keep relative aspect-[4/5] overflow-hidden rounded-[28px]" style={{ background: BACKDROP }}><Face person={p} className="absolute inset-x-0 bottom-0 w-full" /></div>
                <h2 className="mt-3 text-[16px] font-semibold leading-tight md:text-[18px]">{say(p.name)}</h2>
                <p className="nc-mono mt-1.5 text-[10px] uppercase leading-snug text-black/55">{say(p.role)}</p>
              </li>
            ))}
          </ul>
          {off.length > 0 && (
            <div data-m="" className="mt-10 border-t pt-5 md:mt-14" style={HAIR}>
              <p className="nc-mono text-[11px] uppercase text-black/55">{w.rest}</p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
                {off.map((p) => (
                  <li key={p.id} className="flex items-center gap-2.5 opacity-60">
                    <Photo person={p} round className="w-9 grayscale" />
                    <span className="text-[14px] font-medium">{say(p.name)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 8 · Deck ───────────────────────── */

export function Deck() {
  const { w, say, isRTL } = useWords();
  const [at, setAt] = useState(0);
  const n = PEOPLE.length;
  const go = (step: number) => setAt((v) => (v + step + n) % n);
  const person = PEOPLE[at];
  const dir = isRTL ? -1 : 1;
  const keys = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(dir);
    if (e.key === "ArrowLeft") go(-dir);
  };
  // Where a card sits by how far it is from the top of the deck: 0 is on top, the last one has just been dealt away.
  const seat = (pos: number): CSSProperties =>
    pos === 0 ? { transform: "none", opacity: 1, zIndex: 30 }
    : pos === 1 ? { transform: `translate(${5 * dir}%, 2.5%) rotate(${4 * dir}deg) scale(.96)`, opacity: 1, zIndex: 20, filter: "brightness(.86)" }
    : pos === 2 ? { transform: `translate(${10 * dir}%, 5%) rotate(${8 * dir}deg) scale(.92)`, opacity: 1, zIndex: 10, filter: "brightness(.72)" }
    : pos === n - 1 ? { transform: `translate(${-125 * dir}%, 6%) rotate(${-16 * dir}deg)`, opacity: 0, zIndex: 40 }
    : { transform: `translate(${12 * dir}%, 6%) rotate(${9 * dir}deg) scale(.9)`, opacity: 0, zIndex: 0 };

  return (
    <section className={`${WRAP} overflow-x-clip`} onKeyDown={keys}>
      <div data-in="" className="mx-auto grid max-w-[1500px] items-center gap-x-16 gap-y-10 md:grid-cols-[auto_1fr]">
        <div className="relative mx-auto aspect-[4/5] w-[min(74vw,340px)] md:mx-0 md:w-[clamp(280px,29vw,420px)]">
          {PEOPLE.map((p, i) => {
            const pos = (i - at + n) % n;
            return (
              <button key={p.id} type="button" tabIndex={pos === 0 ? 0 : -1} aria-hidden={pos === 0 ? undefined : true} aria-label={w.next} onClick={() => go(1)} className="nc-keep absolute inset-0 cursor-pointer overflow-hidden rounded-[32px] shadow-[0_24px_50px_-28px_rgba(0,0,0,.6)] transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none" style={{ background: BACKDROP, ...seat(pos) }}>
                <Face person={p} className="absolute inset-x-0 bottom-0 w-full" />
              </button>
            );
          })}
        </div>
        <div className="min-w-0">
          <p dir="ltr" className="nc-mono text-[12px] text-black/55 rtl:text-end">{pad2(at + 1)} / {pad2(n)}</p>
          <div aria-live="polite" key={person.id}>
            <h2 className="nc-tight tm-up mt-3 text-[clamp(2.6rem,7vw,7rem)] font-medium leading-[1.02]">{say(person.name)}</h2>
            <p className="tm-up nc-tight mt-4 text-[clamp(1.2rem,2.2vw,2rem)] font-medium" style={{ animationDelay: ".08s" }}><Pill>{say(person.role)}</Pill></p>
          </div>
          <div className="mt-8 flex gap-2.5 md:mt-12">
            <button type="button" aria-label={w.prev} onClick={() => go(-1)} className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-black/20 transition-colors duration-150 hover:border-black hover:bg-black hover:text-white"><Arrow flip={!isRTL} /></button>
            <button type="button" aria-label={w.next} onClick={() => go(1)} className="nc-keep flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[#0a0a0a] text-white transition-colors duration-150 hover:bg-[#713DAD]"><Arrow flip={isRTL} /></button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2 md:mt-12">
            {PEOPLE.map((p, i) => (
              <li key={p.id}>
                <button type="button" aria-label={say(p.name)} aria-current={i === at ? "true" : undefined} onClick={() => setAt(i)} className={`block cursor-pointer rounded-full p-0.5 outline-2 outline-offset-2 transition-[opacity,filter] duration-300 ${i === at ? "outline outline-black" : "opacity-55 grayscale hover:opacity-100 hover:grayscale-0"}`}>
                  <Photo person={p} round className="w-10 md:w-11" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 9 · Parade ───────────────────────── */

export function Parade() {
  const { w, say, isRTL } = useWords();
  const [paused, setPaused] = useState(false);
  const rows = [PEOPLE.filter((_, i) => i % 2 === 0), PEOPLE.filter((_, i) => i % 2 === 1)];
  return (
    <section className={`${WRAP} !px-0`}>
      <div data-in="" className="tm-mqs" data-paused={paused ? "" : undefined}>
        <div className="flex justify-end px-5 md:px-12">
          <button type="button" aria-pressed={paused} onClick={() => setPaused((v) => !v)} className="nc-mono flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-black/20 px-4 text-[11px] font-medium uppercase transition-colors duration-150 hover:border-black">
            <span aria-hidden="true" className="flex h-2.5 w-2.5 items-center justify-center">{paused ? <span className="h-0 w-0 border-y-[5px] border-s-[9px] border-y-transparent border-s-current" /> : <span className="flex gap-[3px]"><span className="h-2.5 w-[3px] bg-current" /><span className="h-2.5 w-[3px] bg-current" /></span>}</span>
            {paused ? w.play : w.pause}
          </button>
        </div>
        {rows.map((row, r) => (
          <div key={r} dir="ltr" className="tm-mqrow mt-6 overflow-hidden md:mt-8">
            <ul className="tm-mq" data-rev={r % 2 ? "" : undefined} style={{ "--d": `${row.length * 11}s` } as CSSProperties}>
              {[0, 1, 2, 3].flatMap((copy) =>
                row.map((p) => (
                  <li key={`${copy}-${p.id}`} aria-hidden={copy ? true : undefined} dir={isRTL ? "rtl" : "ltr"} className="w-[clamp(170px,22vw,340px)] shrink-0 pe-3 md:pe-5">
                    <div className="nc-keep relative aspect-[4/5] overflow-hidden rounded-[28px]" style={{ background: BACKDROP }}><Face person={p} className="absolute inset-x-0 bottom-0 w-full" /></div>
                    <h2 className="mt-3 text-[15px] font-semibold leading-tight md:text-[19px]">{say(p.name)}</h2>
                    <p className="nc-mono mt-1.5 text-[10px] uppercase leading-snug text-black/55">{say(p.role)}</p>
                  </li>
                )),
              )}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── 10 · Mosaic ───────────────────────── */

function Stat({ n, label, bg, ink = "#fff" }: { n: number; label: string; bg: string; ink?: string }) {
  return (
    <li data-card="" className="nc-keep col-span-2 flex min-h-[9.5rem] flex-col justify-between rounded-[28px] p-5 md:p-6" style={{ background: bg, color: ink }}>
      <span dir="ltr" className="nc-tight text-[clamp(3.4rem,7vw,6.5rem)] font-medium leading-[0.9] rtl:text-end">{pad2(n)}</span>
      <span className="nc-mono text-[11px] font-medium uppercase">{label}</span>
    </li>
  );
}

export function Mosaic() {
  const { w, say, stages } = useWords();
  const roles = new Set(PEOPLE.map((p) => p.role.en)).size;
  const tile = (p: Person, shape: "big" | "wide" | "one") =>
    shape === "wide" ? (
      <li key={p.id} data-card="" className="group col-span-2 flex items-stretch gap-4 overflow-hidden rounded-[28px] bg-white p-2.5">
        <div className="nc-keep relative aspect-square w-[46%] shrink-0 overflow-hidden rounded-[20px]" style={{ background: BACKDROP }}><Face person={p} className="absolute inset-0 h-full w-full transition-transform duration-500 ease-out group-hover:scale-105" /></div>
        <div className="flex min-w-0 flex-col justify-end pb-2 pe-2">
          <h2 className="nc-tight text-[clamp(1.3rem,2.1vw,2.1rem)] font-medium leading-[1.08]">{say(p.name)}</h2>
          <p className="nc-mono mt-2 text-[10px] uppercase leading-snug text-black/60">{say(p.role)}</p>
        </div>
      </li>
    ) : (
      <li key={p.id} data-card="" className={`nc-keep group relative overflow-hidden rounded-[28px] ${shape === "big" ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`} style={{ background: BACKDROP }}>
        <Face person={p} className="absolute inset-0 h-full w-full transition-transform duration-500 ease-out group-hover:scale-105" />
        <Label person={p} big={shape === "big"} className={`absolute bottom-2 start-2 max-w-[calc(100%-1rem)] ${shape === "big" ? "md:bottom-3 md:start-3" : ""}`} />
      </li>
    );
  const [lead, a, b, c, d, e, f, g, h, i, j, k, l] = PEOPLE;
  return (
    <section className={WRAP}>
      <ul className="mx-auto grid max-w-[1500px] grid-flow-dense grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 xl:grid-cols-6">
        {tile(lead, "big")}
        <Stat n={PEOPLE.length} label={w.people} bg={PURPLE} />
        {tile(a, "one")}{tile(b, "one")}
        {tile(c, "wide")}
        {tile(d, "one")}{tile(e, "one")}
        <Stat n={roles} label={w.roles} bg={YELLOW} ink="#0a0a0a" />
        {tile(f, "one")}{tile(g, "one")}{tile(h, "one")}{tile(i, "one")}
        {tile(j, "wide")}
        <Stat n={stages.length} label={w.stages} bg="#0a0a0a" />
        {tile(k, "one")}{tile(l, "one")}
      </ul>
    </section>
  );
}

/* ───────────────────────── 11 · Stickers ───────────────────────── */

const TILT = [-7, 5, -3, 8, -6, 4, -9, 6, -4, 7, -5, 3, -8];
const DROP = [0, 22, -10, 16, -4, 26, 8, -12, 20, 2, 14, -6, 18];

export function Stickers() {
  const { w, say } = useWords();
  const sheet = useRef<HTMLUListElement>(null);
  const top = useRef(10);
  const grab = (e: ReactPointerEvent<HTMLLIElement>) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const el = e.currentTarget;
    const [x0, y0] = (el.style.translate || "0px 0px").split(" ").map(parseFloat);
    const sx = e.clientX - x0, sy = e.clientY - (y0 || 0);
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = String(++top.current);
    el.dataset.drag = "";
    const move = (ev: PointerEvent) => { el.style.translate = `${ev.clientX - sx}px ${ev.clientY - sy}px`; };
    const drop = () => {
      delete el.dataset.drag;
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", drop);
      el.removeEventListener("pointercancel", drop);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", drop);
    el.addEventListener("pointercancel", drop);
  };
  const tidy = () => sheet.current?.querySelectorAll<HTMLElement>(".tm-stk").forEach((el) => { el.style.translate = ""; });

  return (
    <section className={WRAP}>
      <div data-in="" className="mx-auto max-w-[1500px] rounded-[36px] bg-white px-4 pb-12 pt-5 md:px-8 md:pb-20 md:pt-7">
        <div className="flex items-center justify-between gap-4">
          <p className="nc-mono text-[11px] uppercase text-black/55">{w.sheet} · {w.pieces(PEOPLE.length)} <span className="max-md:hidden">· {w.drag}</span></p>
          <button type="button" onClick={tidy} className="nc-mono flex h-11 cursor-pointer items-center rounded-full border border-black/20 px-4 text-[11px] font-medium uppercase transition-colors duration-150 hover:border-black max-md:hidden">{w.tidy}</button>
        </div>
        <ul ref={sheet} className="mt-8 flex flex-wrap justify-center gap-x-[4vw] gap-y-9 md:mt-12 md:gap-x-[3.2vw] md:gap-y-14">
          {PEOPLE.map((p, i) => (
            <li key={p.id} data-pop="" onPointerDown={grab} className="tm-stk relative flex select-none flex-col items-center" style={{ "--rot": `${TILT[i % TILT.length]}deg`, marginTop: DROP[i % DROP.length] } as CSSProperties}>
              <Photo person={p} sticker className="w-[clamp(104px,14vw,200px)]" />
              <span className="nc-keep relative -mt-4 max-w-[13rem] rounded-full bg-white px-3.5 py-2 text-center text-[#0a0a0a]" style={{ border: `2.5px solid ${LINE}`, boxShadow: "0 8px 10px -4px rgba(0,0,0,.25)", rotate: `${-TILT[i % TILT.length] * 1.4}deg` }}>
                <span className="block text-[12px] font-semibold leading-tight md:text-[14px]">{say(p.name)}</span>
                <span className="nc-mono mt-0.5 block text-[8px] uppercase leading-none text-black/60 md:text-[9px]">{say(p.role)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── 12 · Slices ───────────────────────── */

export function Slices() {
  const { say } = useWords();
  const [open, setOpen] = useState(0);
  return (
    <section className={WRAP}>
      <ul data-in="" className="mx-auto flex max-w-[1500px] flex-col gap-1.5 md:h-[min(72vh,700px)] md:min-h-[480px] md:flex-row">
        {PEOPLE.map((p, i) => {
          const on = i === open;
          return (
            <li key={p.id} className={`min-h-0 min-w-0 transition-[flex-grow,height] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none md:basis-0 ${on ? "max-md:h-[330px] md:grow-[8]" : "max-md:h-[68px] md:grow"}`}>
              <button type="button" aria-expanded={on} aria-label={`${say(p.name)}, ${say(p.role)}`} onClick={() => setOpen(i)} onFocus={() => setOpen(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)} className="nc-keep relative block h-full w-full cursor-pointer overflow-hidden rounded-[22px] text-start" style={{ background: BACKDROP }}>
                <Face person={p} className={`absolute max-w-none transition-[filter] duration-500 max-md:left-0 max-md:top-1/2 max-md:w-full max-md:-translate-y-[40%] md:bottom-0 md:left-1/2 md:h-full md:w-auto md:-translate-x-1/2 ${on ? "" : "grayscale brightness-90"}`} />
                <span dir="ltr" className={`nc-mono absolute top-3 rounded-full bg-white px-2 py-1.5 text-[10px] font-medium leading-none text-[#0a0a0a] transition-opacity duration-300 max-md:hidden ${on ? "start-3" : "left-1/2 -translate-x-1/2"}`}>{pad2(i + 1)}</span>
                <span className={`absolute bottom-2 start-2 transition-opacity duration-300 md:bottom-3 md:start-3 ${on ? "opacity-100 delay-200" : "md:opacity-0"}`}><Label person={p} big={on} className="whitespace-nowrap" /></span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────────────────────── 13 · Photo ───────────────────────── */

// The cut-outs stop at the shoulders, so their edges melt into the backdrop: the sides always, and the bottom too
// for anyone standing behind another row.
const SIDES = "linear-gradient(to right, transparent, #000 16%, #000 84%, transparent)";
const FOOT = "linear-gradient(to bottom, #000 60%, transparent 97%)";
const FADE: CSSProperties = { maskImage: SIDES, WebkitMaskImage: SIDES };
const FADE_BACK: CSSProperties = { maskImage: `${SIDES}, ${FOOT}`, WebkitMaskImage: `${SIDES}, ${FOOT}`, maskComposite: "intersect", WebkitMaskComposite: "source-in" };
// Who stands where: the lists are indexes into PEOPLE, back row first.
const LINEUP_WIDE = [[4, 9, 2, 12, 5, 10, 7], [3, 6, 0, 1, 11, 8]];
const LINEUP_TALL = [[4, 9, 12, 5, 10], [3, 2, 7, 8], [6, 0, 1, 11]];

function Lineup({ rows, who, pick, corner = false, className }: { rows: number[][]; who: string | null; pick: (id: string | null) => void; corner?: boolean; className: string }) {
  const { say } = useWords();
  const picked = PEOPLE.find((p) => p.id === who);
  return (
    <div onPointerLeave={() => pick(null)} className={`nc-keep relative overflow-hidden rounded-[36px] ${corner ? "pt-[22%]" : "pt-[9%]"} ${className}`} style={{ background: BACKDROP }}>
      {corner && picked && <span className="tm-up absolute start-3 top-3 z-20" key={picked.id}><Label person={picked} /></span>}
      {rows.map((row, r) => {
        const share = (r === 0 ? 86 : 96) / (row.length * 0.74 + 0.26);
        return (
          <ul key={r} className="relative flex items-end justify-center" style={{ marginTop: r ? `-${share * 0.42}%` : 0, zIndex: r + 1 }}>
            {row.map((k) => {
              const p = PEOPLE[k], on = who === p.id;
              return (
                <li key={p.id} className="relative shrink-0" style={{ width: `${share}%`, marginInline: `-${share * 0.13}%`, zIndex: on ? 5 : undefined }}>
                  <button type="button" aria-label={`${say(p.name)}, ${say(p.role)}`} aria-pressed={on} onPointerEnter={(e) => e.pointerType === "mouse" && pick(p.id)} onFocus={() => pick(p.id)} onClick={() => pick(on ? null : p.id)} className={`block w-full cursor-pointer transition-[filter,translate] duration-300 ease-out ${who && !on ? "brightness-[.5] saturate-[.4]" : ""} ${on ? "-translate-y-[3%]" : ""}`}>
                    <span className="block" style={r < rows.length - 1 ? FADE_BACK : FADE}><Face person={p} className="w-full" /></span>
                  </button>
                  {!corner && <span className={`pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-[70%] transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"}`}><Label person={p} className="whitespace-nowrap shadow-[0_10px_22px_-10px_rgba(0,0,0,.5)]" /></span>}
                </li>
              );
            })}
          </ul>
        );
      })}
    </div>
  );
}

export function GroupPhoto() {
  const { w, say, isRTL } = useWords();
  const [who, setWho] = useState<string | null>(null);
  const caption = (rows: number[][], className: string) => (
    <dl className={`mt-5 flex-col gap-2.5 md:mt-7 ${className}`}>
      {rows.map((row, r) => (
        <div key={r} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <dt className="nc-mono text-[11px] uppercase text-black/55">{w.rows[rows.length === 2 && r === 1 ? 2 : r]}, {w.side}</dt>
          <dd className="text-[14px] leading-relaxed md:text-[16px]">
            {row.map((k, n) => (
              <span key={k}>
                <button type="button" onPointerEnter={(e) => e.pointerType === "mouse" && setWho(PEOPLE[k].id)} onPointerLeave={() => setWho(null)} onClick={() => setWho(PEOPLE[k].id)} className={`cursor-pointer font-medium underline-offset-4 transition-colors duration-150 hover:underline ${who === PEOPLE[k].id ? "text-[#713DAD] underline" : ""}`}>{say(PEOPLE[k].name)}</button>
                {n < row.length - 1 ? `${isRTL ? "،" : ","} ` : "."}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
  return (
    <section className={WRAP}>
      <div data-in="" className="mx-auto max-w-[1500px]">
        <Lineup rows={LINEUP_WIDE} who={who} pick={setWho} className="max-md:hidden" />
        <Lineup rows={LINEUP_TALL} who={who} pick={setWho} corner className="md:hidden" />
        {caption(LINEUP_WIDE, "hidden md:flex")}
        {caption(LINEUP_TALL, "flex md:hidden")}
      </div>
    </section>
  );
}

export const IDEAS = [Index, Match, Deck, Parade, Mosaic, Stickers, Slices, GroupPhoto];
