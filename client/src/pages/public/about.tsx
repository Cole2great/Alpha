import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Globe2, Users, Award, Shield, TrendingUp, Zap, Target, HeartHandshake,
  Building2, Briefcase, Lock, Cpu, ChevronRight, BadgeCheck,
} from "lucide-react";

const stats = [
  { value: "2.5M+", label: "Active Traders", icon: Users },
  { value: "$48B+", label: "Monthly Volume", icon: TrendingUp },
  { value: "120+", label: "Countries Served", icon: Globe2 },
  { value: "99.99%", label: "Platform Uptime", icon: Zap },
];

const values = [
  {
    icon: Shield,
    title: "Security First",
    description: "Bank-grade encryption, segregated client funds, and continuous security audits protect every account.",
  },
  {
    icon: HeartHandshake,
    title: "Transparent Pricing",
    description: "No hidden fees, no markups on spreads, no surprises. What you see is exactly what you pay.",
  },
  {
    icon: Cpu,
    title: "Cutting-Edge Tech",
    description: "Sub-millisecond execution, AI-driven analytics, and infrastructure built for institutional-grade performance.",
  },
  {
    icon: Target,
    title: "Trader-Centric",
    description: "Every feature is shaped by trader feedback. We exist to help our clients succeed in the markets.",
  },
];

const milestones = [
  { year: "2020", title: "Founded", description: "Alpha Markets launches with a small team of traders, engineers, and quants." },
  { year: "2021", title: "100K Users", description: "Surpassed 100,000 active accounts across 40 countries within our first year." },
  { year: "2022", title: "Copy Trading Launch", description: "Released our flagship social trading network connecting traders worldwide." },
  { year: "2023", title: "AI Bots Beta", description: "Introduced proprietary AI trading algorithms with verified performance data." },
  { year: "2024", title: "Global Expansion", description: "Opened regional offices and added support for 25 additional fiat currencies." },
  { year: "2025", title: "$48B Monthly Volume", description: "Reached new milestone of $48 billion traded monthly with 2.5M active clients." },
];

const leadership = [
  { name: "Marcus Holloway", role: "Chief Executive Officer", initials: "MH", bio: "20+ years in institutional trading. Former Head of FX at a top-tier investment bank." },
  { name: "Sofia Martinez", role: "Chief Technology Officer", initials: "SM", bio: "Built low-latency trading systems at major exchanges. PhD in Distributed Systems." },
  { name: "James Chen", role: "Chief Compliance Officer", initials: "JC", bio: "Former regulator with expertise in global financial markets compliance." },
  { name: "Priya Anand", role: "Chief Product Officer", initials: "PA", bio: "Veteran fintech product leader behind several award-winning trading platforms." },
];

const licenses = [
  "CySEC (Cyprus Securities and Exchange Commission)",
  "FCA (Financial Conduct Authority, UK)",
  "ASIC (Australian Securities and Investments Commission)",
  "FSCA (Financial Sector Conduct Authority, South Africa)",
];

export default function AboutPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-24 px-4">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/5 via-background to-background" />
        <div className="absolute inset-0 -z-10 [background:radial-gradient(circle_at_50%_0%,hsl(var(--primary)/0.15),transparent_50%)]" />
        <div className="container mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold uppercase tracking-wider mb-6" data-testid="badge-since">
              <BadgeCheck className="w-3.5 h-3.5" /> Trusted Since 2020
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold mb-6 leading-tight">
              Building the future of <span className="text-gradient-blue">retail trading</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Alpha Markets is a global multi-asset broker built by traders, for traders. We combine
              institutional-grade infrastructure with intuitive design to give every client a real
              edge in the markets.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-10">
              <Link href="/signup">
                <Button size="lg" className="font-bold h-12 px-8" data-testid="btn-hero-signup">
                  Open Free Account <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="font-bold h-12 px-8" data-testid="btn-hero-contact">
                  Contact Us
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-4 pb-16 lg:pb-24">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <Card className="border-border/50 bg-card/40 backdrop-blur-sm hover:border-primary/30 transition-colors" data-testid={`card-stat-${i}`}>
                  <CardContent className="p-6 text-center space-y-2">
                    <div className="inline-flex p-3 rounded-2xl bg-primary/10 text-primary mb-2">
                      <s.icon className="w-5 h-5" />
                    </div>
                    <div className="text-2xl md:text-4xl font-display font-bold">{s.value}</div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground font-bold">{s.label}</div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="px-4 py-16 lg:py-24 bg-muted/20 border-y border-border/30">
        <div className="container mx-auto max-w-6xl grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Our Mission</div>
            <h2 className="text-3xl md:text-5xl font-display font-bold leading-tight">
              Democratizing access to global markets
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              For too long, professional trading tools were reserved for hedge funds and institutions.
              Alpha Markets changes that. Our mission is to give every trader — no matter their account
              size — the same execution speed, deep liquidity, and analytical horsepower the pros use.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              We believe transparent pricing, honest education, and powerful technology can unlock
              opportunity for millions of people worldwide.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-2 gap-4"
          >
            {values.map((v) => (
              <Card key={v.title} className="border-border/50 bg-card/60 hover:border-primary/30 transition-all hover:-translate-y-1" data-testid={`card-value-${v.title.toLowerCase().replace(/\s+/g, '-')}`}>
                <CardContent className="p-5 space-y-3">
                  <div className="inline-flex p-2.5 rounded-xl bg-primary/10 text-primary">
                    <v.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold">{v.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{v.description}</p>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Timeline / Story */}
      <section className="px-4 py-16 lg:py-24">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center space-y-4 mb-16">
            <div className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Our Story</div>
            <h2 className="text-3xl md:text-5xl font-display font-bold">
              From startup to global broker
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Five years of relentless focus on trader success — here are the moments that shaped us.
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/40 via-primary/20 to-transparent md:-translate-x-1/2" />
            <div className="space-y-10">
              {milestones.map((m, i) => (
                <motion.div
                  key={m.year}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.5 }}
                  className={`relative flex md:items-center gap-6 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}
                  data-testid={`milestone-${m.year}`}
                >
                  <div className="hidden md:block flex-1" />
                  <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-primary ring-4 ring-background" />
                  <div className="flex-1 pl-12 md:pl-0">
                    <Card className="border-border/50 bg-card/60 hover:border-primary/30 transition-colors">
                      <CardContent className="p-5">
                        <div className="text-primary font-display font-bold text-2xl mb-1">{m.year}</div>
                        <h3 className="font-bold mb-1">{m.title}</h3>
                        <p className="text-sm text-muted-foreground">{m.description}</p>
                      </CardContent>
                    </Card>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="px-4 py-16 lg:py-24 bg-muted/20 border-y border-border/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center space-y-4 mb-12">
            <div className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Leadership</div>
            <h2 className="text-3xl md:text-5xl font-display font-bold">Built by industry veterans</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Decades of combined experience in trading, technology, and regulation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {leadership.map((p, i) => (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <Card className="border-border/50 bg-card/60 hover:border-primary/30 transition-colors h-full" data-testid={`card-leader-${p.initials.toLowerCase()}`}>
                  <CardContent className="p-6 text-center space-y-4">
                    <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-primary to-primary/40 flex items-center justify-center text-2xl font-display font-bold text-white">
                      {p.initials}
                    </div>
                    <div>
                      <h3 className="font-bold">{p.name}</h3>
                      <div className="text-xs text-primary font-bold uppercase tracking-wider mt-1">{p.role}</div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{p.bio}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Regulation */}
      <section className="px-4 py-16 lg:py-24">
        <div className="container mx-auto max-w-5xl">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <div className="text-xs font-bold uppercase tracking-[0.3em] text-primary">Regulation & Trust</div>
              <h2 className="text-3xl md:text-5xl font-display font-bold leading-tight">
                Licensed and regulated worldwide
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Your security is non-negotiable. Alpha Markets operates under strict oversight from
                multiple top-tier financial regulators across the globe. Client funds are held in
                segregated accounts at tier-1 banks, and we maintain full operational and financial
                audits year-round.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <div className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg border border-success/20 bg-success/5 text-success">
                  <Lock className="w-4 h-4" /> Segregated Funds
                </div>
                <div className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg border border-success/20 bg-success/5 text-success">
                  <Shield className="w-4 h-4" /> SSL Encrypted
                </div>
                <div className="flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg border border-success/20 bg-success/5 text-success">
                  <Award className="w-4 h-4" /> Audited Annually
                </div>
              </div>
            </div>
            <Card className="border-border/50 bg-card/60">
              <CardContent className="p-6 space-y-3">
                <h3 className="font-bold flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" /> Regulatory Licenses
                </h3>
                {licenses.map((l) => (
                  <div key={l} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-border/30" data-testid={`license-${l.split(' ')[0].toLowerCase()}`}>
                    <BadgeCheck className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{l}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Careers CTA */}
      <section className="px-4 pb-20 lg:pb-32">
        <div className="container mx-auto max-w-5xl">
          <Card className="border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent overflow-hidden">
            <CardContent className="p-8 md:p-14 text-center space-y-6">
              <div className="inline-flex p-3 rounded-2xl bg-primary/10 text-primary">
                <Briefcase className="w-6 h-6" />
              </div>
              <h2 className="text-3xl md:text-5xl font-display font-bold">Build the future with us</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                We're hiring across engineering, trading, design, and customer success. If you want to shape
                the next generation of trading technology, we'd love to hear from you.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link href="/contact">
                  <Button size="lg" className="font-bold h-12 px-8" data-testid="btn-careers-contact">
                    View Open Roles <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button size="lg" variant="outline" className="font-bold h-12 px-8" data-testid="btn-careers-talk">
                    Talk to Us
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
