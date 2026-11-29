import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContactForm } from "@/lib/contact";

export function ContactSection() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [details, setDetails] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email || !details) return;
    setStatus("loading");
    try {
      const res = await submitContactForm({
        name,
        email,
        company,
        details,
        service: "General Inquiry",
        budget: "Not specified",
      });
      if (res.ok) {
        setStatus("success");
        setName("");
        setEmail("");
        setCompany("");
        setDetails("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      id="contact"
      className="py-32 bg-[#050505] relative overflow-hidden"
      data-testid="section-contact"
    >
      <div className="container mx-auto px-6 lg:px-20 md:px-12 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-[clamp(2.5rem,8vw,6rem)] font-black tracking-tighter leading-none mb-6">
              READY TO <span className="text-gradient">SHIFT UP?</span>
            </h2>
            <p className="text-xl md:text-2xl text-white/60">
              Let's build something extraordinary together.
            </p>
          </div>

          <div className="glass p-8 md:p-12 rounded-3xl border border-white/10 relative">
            {status === "success" ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-3xl">
                  ✓
                </div>
                <h3 className="text-2xl font-bold text-white">Message Sent!</h3>
                <p className="text-white/60 text-center">We'll get back to you within 24 hours.</p>
                <button
                  onClick={() => setStatus("idle")}
                  className="mt-4 text-sm text-white/40 hover:text-white/70 transition-colors underline underline-offset-4"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/70">Name *</label>
                    <Input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-white/5 border-white/10 focus:border-[#713DAD] text-white h-12"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/70">Email *</label>
                    <Input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-white/5 border-white/10 focus:border-[#713DAD] text-white h-12"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/70">Company / Startup</label>
                  <Input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="bg-white/5 border-white/10 focus:border-[#713DAD] text-white h-12"
                    placeholder="Your Company"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/70">Project Details *</label>
                  <Textarea
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="bg-white/5 border-white/10 focus:border-[#713DAD] text-white min-h-[150px]"
                    placeholder="Tell us about your vision..."
                  />
                </div>

                {status === "error" && (
                  <p className="text-sm text-red-400">Something went wrong. Please try again.</p>
                )}

                <div className="pt-4 flex justify-end">
                  <Button
                    type="submit"
                    disabled={status === "loading"}
                    size="lg"
                    className="cta-button px-6 text-sm font-bold disabled:opacity-60"
                  >
                    {status === "loading" ? "Sending…" : "Send Message"}
                  </Button>
                </div>
              </form>
            )}
          </div>

          <div className="mt-16 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-white/60 border-t border-white/10 pt-8">
            <a href="mailto:hello@shiftup.digital" className="hover:text-white transition-colors">
              hello@shiftup.digital
            </a>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">
                Twitter / X
              </a>
              <a href="#" className="hover:text-white transition-colors">
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
