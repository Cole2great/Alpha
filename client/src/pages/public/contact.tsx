import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  Mail, Phone, MapPin, Clock, MessageSquare, ChevronDown,
  ChevronRight, HeadphonesIcon, Send, ShieldCheck, Globe2,
  CheckCircle2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const faqs = [
  {
    q: "How do I open a trading account?",
    a: "Simply click 'Sign Up', fill in your details, verify your email, and complete a quick KYC check. You can start trading in under 10 minutes.",
  },
  {
    q: "What documents are needed for KYC verification?",
    a: "A government-issued photo ID (passport or national ID card) and a proof-of-address document (utility bill or bank statement dated within 3 months).",
  },
  {
    q: "What is the minimum deposit amount?",
    a: "The minimum deposit is $10 USD. You can deposit via bank transfer, credit/debit card, or cryptocurrency.",
  },
  {
    q: "How long do withdrawals take to process?",
    a: "Withdrawal requests are typically processed within 24 hours on business days. Crypto withdrawals are usually instant; bank transfers may take 1-3 business days.",
  },
  {
    q: "Is my money safe with Alpha Markets?",
    a: "Yes. Client funds are held in segregated accounts at tier-1 banks, fully separated from company funds. We are regulated by multiple financial authorities.",
  },
  {
    q: "Do you offer a demo account?",
    a: "Yes — every new account gets access to a virtual balance for practice trading before going live. No real money is at risk.",
  },
];

const offices = [
  { city: "London", country: "United Kingdom", address: "123 Trading Tower, Canary Wharf, E14 5AB", flag: "🇬🇧", primary: true },
  { city: "Limassol", country: "Cyprus", address: "25 Spyrou Araouzou Street, 3036", flag: "🇨🇾", primary: false },
  { city: "Sydney", country: "Australia", address: "Level 12, 1 Market Street, NSW 2000", flag: "🇦🇺", primary: false },
];

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", subject: "", message: "" });
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.message || !form.firstName) {
      toast({ variant: "destructive", title: "Required fields missing", description: "Please fill in your name, email and message." });
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    setSubmitted(true);
    toast({ title: "Message Sent", description: "We'll get back to you within 24 hours." });
  };

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-20 px-4">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/5 via-background to-background" />
        <div className="absolute inset-0 -z-10 [background:radial-gradient(circle_at_50%_0%,hsl(var(--primary)/0.12),transparent_50%)]" />
        <div className="container mx-auto max-w-5xl text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 mb-6 px-4 py-1.5 text-xs font-bold uppercase tracking-wider">
              <HeadphonesIcon className="w-3.5 h-3.5 mr-1.5" /> 24/7 Support
            </Badge>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-5 leading-tight">
              We're here to <span className="text-gradient-blue">help you</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Our multilingual support team is available around the clock. Reach us by email,
              phone, or live chat — we typically respond within minutes.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="px-4 pb-16">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: MessageSquare,
                title: "Live Chat",
                detail: "Available 24/7",
                sub: "Fastest response — under 2 min",
                cta: "Start Chat",
                color: "bg-primary/10 text-primary",
              },
              {
                icon: Mail,
                title: "Email Support",
                detail: "support@alphamarkets.com",
                sub: "Reply within 24 hours",
                cta: "Send Email",
                href: "mailto:support@alphamarkets.com",
                color: "bg-blue-500/10 text-blue-500",
              },
              {
                icon: Phone,
                title: "Phone",
                detail: "+44 20 1234 5678",
                sub: "Mon–Fri, 08:00–20:00 GMT",
                cta: "Call Us",
                href: "tel:+442012345678",
                color: "bg-green-500/10 text-green-500",
              },
              {
                icon: ShieldCheck,
                title: "Compliance",
                detail: "compliance@alphamarkets.com",
                sub: "KYC & regulatory queries",
                cta: "Contact",
                href: "mailto:compliance@alphamarkets.com",
                color: "bg-amber-500/10 text-amber-500",
              },
            ].map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <Card className="h-full border-border/50 bg-card/60 hover:border-primary/30 hover:-translate-y-1 transition-all" data-testid={`card-contact-${c.title.toLowerCase().replace(/\s/g, '-')}`}>
                  <CardContent className="p-6 flex flex-col gap-4 h-full">
                    <div className={`inline-flex p-3 rounded-2xl w-fit ${c.color}`}>
                      <c.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold mb-1">{c.title}</h3>
                      <p className="text-sm font-medium">{c.detail}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{c.sub}</p>
                    </div>
                    {c.href ? (
                      <a href={c.href}>
                        <Button variant="outline" size="sm" className="w-full font-bold">
                          {c.cta} <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </a>
                    ) : (
                      <Button size="sm" className="w-full font-bold" data-testid="btn-live-chat">
                        {c.cta} <ChevronRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Form + Info */}
      <section className="px-4 pb-16 lg:pb-24">
        <div className="container mx-auto max-w-6xl grid lg:grid-cols-5 gap-10">

          {/* Contact Form */}
          <div className="lg:col-span-3">
            <Card className="border-border/50 bg-card/60">
              <CardContent className="p-8">
                <h2 className="text-2xl font-display font-bold mb-2">Send us a message</h2>
                <p className="text-muted-foreground text-sm mb-6">Fill in the form below and a member of our team will get back to you shortly.</p>

                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12 space-y-4"
                    data-testid="success-message"
                  >
                    <div className="inline-flex p-4 rounded-full bg-success/10 text-success">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-bold">Message Received!</h3>
                    <p className="text-muted-foreground max-w-xs mx-auto">
                      Thanks for reaching out. We'll reply to <strong>{form.email}</strong> within 24 hours.
                    </p>
                    <Button variant="outline" onClick={() => { setSubmitted(false); setForm({ firstName: "", lastName: "", email: "", subject: "", message: "" }); }}>
                      Send Another Message
                    </Button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">First Name *</label>
                        <Input placeholder="John" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} data-testid="input-contact-first-name" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Last Name</label>
                        <Input placeholder="Doe" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} data-testid="input-contact-last-name" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email Address *</label>
                      <Input type="email" placeholder="john@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="input-contact-email" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Subject</label>
                      <Input placeholder="e.g. Account verification, withdrawal issue…" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} data-testid="input-contact-subject" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Message *</label>
                      <Textarea
                        placeholder="Describe your question or issue in detail…"
                        className="min-h-[130px] resize-none"
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        data-testid="textarea-contact-message"
                      />
                    </div>
                    <Button type="submit" className="w-full h-12 font-bold text-base" disabled={submitting} data-testid="btn-send-message">
                      {submitting ? (
                        <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending…</span>
                      ) : (
                        <span className="flex items-center gap-2"><Send className="w-4 h-4" /> Send Message</span>
                      )}
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">By submitting you agree to our <Link href="/legal" className="underline hover:text-foreground">Privacy Policy</Link>.</p>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Support Hours */}
            <Card className="border-border/50 bg-card/60">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-bold flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" /> Support Hours
                </h3>
                {[
                  { label: "Live Chat", hours: "24/7 — Always open" },
                  { label: "Email", hours: "24/7 — 24h reply" },
                  { label: "Phone (UK)", hours: "Mon–Fri  08:00–20:00 GMT" },
                  { label: "Phone (AU)", hours: "Mon–Fri  09:00–18:00 AEST" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-sm" data-testid={`support-hours-${row.label.toLowerCase()}`}>
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-medium">{row.hours}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Offices */}
            <Card className="border-border/50 bg-card/60">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-bold flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-primary" /> Our Offices
                </h3>
                {offices.map((o) => (
                  <div key={o.city} className={`flex gap-3 p-3 rounded-xl transition-colors ${o.primary ? "bg-primary/5 border border-primary/20" : "bg-muted/30 border border-border/30"}`} data-testid={`office-${o.city.toLowerCase()}`}>
                    <span className="text-2xl">{o.flag}</span>
                    <div>
                      <div className="font-bold text-sm flex items-center gap-2">
                        {o.city}, {o.country}
                        {o.primary && <Badge className="text-[10px] py-0 h-4 bg-primary/20 text-primary border-primary/20">HQ</Badge>}
                      </div>
                      <div className="text-xs text-muted-foreground flex items-start gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 mt-0.5 shrink-0" /> {o.address}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Platform login CTA */}
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-6 text-center space-y-3">
                <MessageSquare className="w-8 h-8 text-primary mx-auto" />
                <h3 className="font-bold">Already a client?</h3>
                <p className="text-xs text-muted-foreground">Log in to open a support ticket directly inside your account — it's faster and we can access your account details.</p>
                <Link href="/login">
                  <Button className="w-full font-bold" data-testid="btn-login-support">
                    Log in to Support <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 py-16 lg:py-24 bg-muted/20 border-y border-border/30">
        <div className="container mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <div className="text-xs font-bold uppercase tracking-[0.3em] text-primary mb-3">FAQ</div>
            <h2 className="text-3xl md:text-4xl font-display font-bold">Frequently Asked Questions</h2>
            <p className="text-muted-foreground mt-3">Quick answers to the most common questions. Can't find what you need? Chat with us.</p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <Card
                key={i}
                className="border-border/50 bg-card/60 cursor-pointer hover:border-primary/30 transition-colors"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                data-testid={`faq-${i}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-bold text-sm">{faq.q}</h3>
                    <ChevronDown className={`w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                  </div>
                  {openFaq === i && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="text-sm text-muted-foreground mt-3 leading-relaxed"
                      data-testid={`faq-answer-${i}`}
                    >
                      {faq.a}
                    </motion.p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-10">
            <p className="text-muted-foreground text-sm mb-4">Still have questions?</p>
            <Link href="/platform/support">
              <Button className="font-bold" data-testid="btn-open-ticket">
                Open a Support Ticket <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
