import { SiFacebook, SiInstagram, SiTiktok, SiWhatsapp, SiYoutube } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";

export const SOCIALS = [
  {
    icon: SiFacebook,
    href: "https://www.facebook.com/shiftupsolutions/",
    label: "Facebook",
    bg: "#1877F2",
  },
  {
    icon: SiInstagram,
    href: "https://www.instagram.com/shiftup_solutions",
    label: "Instagram",
    bg: "linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)",
  },
  {
    icon: SiWhatsapp,
    href: "https://api.whatsapp.com/send/?phone=201000115851&text&type=phone_number&app_absent=0",
    label: "WhatsApp",
    bg: "#25D366",
  },
  {
    icon: SiTiktok,
    href: "https://www.tiktok.com/@shiftup_solutions",
    label: "TikTok",
    bg: "#010101",
  },
  {
    icon: SiYoutube,
    href: "https://www.youtube.com/@ShiftUpSolutions?themeRefresh=1",
    label: "YouTube",
    bg: "#FF0000",
  },
  {
    icon: FaLinkedinIn,
    href: "https://www.linkedin.com/company/shift-up-solutions/",
    label: "LinkedIn",
    bg: "#0A66C2",
  },
] as const;

type Props = { size?: "sm" | "md"; className?: string };

export function SocialLinks({ size = "md", className = "" }: Props) {
  const dim = size === "sm" ? "w-9 h-9" : "w-11 h-11";
  const icon = size === "sm" ? "w-4 h-4" : "w-5 h-5";

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {SOCIALS.map((s) => {
        const { icon: Icon, href, label, bg } = s;
        return (
          <a
            key={label}
            href={href}
            aria-label={label}
            target="_blank"
            rel="noreferrer"
            data-cursor-grow=""
            className={`${dim} inline-flex items-center justify-center overflow-hidden rounded-full text-white transition-transform duration-300 hover:scale-110`}
            style={{ background: bg }}
          >
            <Icon className={icon} />
          </a>
        );
      })}
    </div>
  );
}
