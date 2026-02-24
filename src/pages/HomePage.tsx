import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ChevronRight, Shield, Globe, Wallet } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster } from '@/components/ui/sonner';
export function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      <ThemeToggle />
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">C</div>
            <span className="font-display font-bold text-xl tracking-tight">Civitas</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/auth?mode=login" className="text-sm font-medium hover:text-primary transition-colors">Sign In</Link>
            <Button asChild size="sm" className="rounded-full px-6">
              <Link to="/auth?mode=register">Join Civitas</Link>
            </Button>
          </div>
        </div>
      </nav>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent -z-10" />
        <div className="max-w-7xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-4 py-1.5 mb-6 text-xs font-semibold tracking-widest uppercase text-primary bg-primary/10 rounded-full">
              The Next Era of Social Coordination
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-extrabold tracking-tight mb-8">
              Governance meets <br />
              <span className="text-gradient">Social Economy</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-10 text-pretty">
              Civitas is a modular social platform where communities own their value. 
              Built-in reputation, internal economy, and collective decision-making.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="h-12 px-8 rounded-full text-lg font-semibold group">
                <Link to="/auth?mode=register">
                  Get Started
                  <ChevronRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="h-12 px-8 rounded-full text-lg font-semibold">
                Explore Communities
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
      {/* Features Grid */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Reputation Engine", icon: Shield, desc: "Your contributions build verifiable status. Unlock governance rights as you help the community grow." },
              { title: "Internal Ledger", icon: Wallet, desc: "Peer-to-peer value transfer integrated directly into the social feed. Tip, fund, and trade seamlessly." },
              { title: "On-Chain Trust", icon: Globe, desc: "Transparent community treasuries and voting mechanisms ensure collective sovereignty." }
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="p-8 rounded-3xl bg-background border border-border/50 shadow-soft hover:shadow-glow transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                  <f.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4">
          <div className="relative p-12 md:p-20 rounded-[3rem] bg-primary overflow-hidden text-primary-foreground text-center shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.1),transparent)] pointer-events-none" />
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">Ready to shape your community?</h2>
            <p className="text-lg md:text-xl opacity-90 mb-10 max-w-xl mx-auto">
              Join thousands of citizens building a more coordinated, value-aligned internet.
            </p>
            <Button asChild variant="secondary" size="lg" className="h-12 px-10 rounded-full font-bold">
              <Link to="/auth?mode=register">Join the Movement</Link>
            </Button>
          </div>
        </div>
      </section>
      <footer className="py-12 border-t border-border/40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground">Civitas</span>
            <span>© 2025</span>
          </div>
          <div className="flex items-center gap-8">
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Governance</a>
          </div>
        </div>
      </footer>
      <Toaster richColors closeButton />
    </div>
  );
}