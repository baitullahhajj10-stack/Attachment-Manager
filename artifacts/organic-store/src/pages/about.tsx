import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Leaf, Heart, Shield, Users, Award, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function AboutPage() {
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 },
  };

  const values = [
    { icon: Leaf, title: "100% Natural", desc: "All our products come directly from nature with no artificial additives." },
    { icon: Shield, title: "Quality Guaranteed", desc: "Every product is carefully tested to ensure the highest quality standards." },
    { icon: Heart, title: "Health First", desc: "We believe in the power of natural products to support a healthy life." },
    { icon: Users, title: "Community Driven", desc: "We work directly with local farmers and honey collectors across Bangladesh." },
    { icon: Award, title: "Premium Standards", desc: "We never compromise on quality. Our customers deserve the best." },
    { icon: Globe, title: "Sustainable", desc: "We're committed to sustainable sourcing practices that protect nature." },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        {/* Hero */}
        <section className="bg-gradient-to-br from-primary/10 to-accent/10 py-20">
          <div className="container mx-auto px-4 text-center">
            <motion.div {...fadeIn}>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                <span className="bangla">আমাদের সম্পর্কে</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">About Sundarban Organic</p>
            </motion.div>
          </div>
        </section>

        {/* Story */}
        <section className="py-16 container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div {...fadeIn} className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6 text-foreground">Our Story</h2>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  Sundarban Organic was born from a deep love for Bangladesh's natural bounty. We started with a simple mission: to bring the purest, most authentic natural products from Bangladesh's forests and farms directly to your doorstep.
                </p>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  The Sundarbans, the world's largest mangrove forest, produces honey unlike anything else on earth. Our honey collectors brave the dense forest to bring you this liquid gold — raw, unprocessed, and bursting with natural goodness.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Today, we've expanded to offer a complete range of organic products including ghee, mustard oil, black seed oil, dates, and herbal supplements — all curated with the same dedication to purity and quality.
                </p>
              </div>
              <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 text-center">
                <div className="text-6xl mb-4">🍯</div>
                <h3 className="text-2xl font-bold bangla text-primary mb-2">সুন্দরবন অর্গানিক</h3>
                <p className="text-muted-foreground">প্রকৃতির সেরা উপহার আপনার দরজায়</p>
                <div className="grid grid-cols-3 gap-4 mt-8">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">500+</div>
                    <div className="text-xs text-muted-foreground">Happy Customers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">10+</div>
                    <div className="text-xs text-muted-foreground">Products</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">100%</div>
                    <div className="text-xs text-muted-foreground">Natural</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.h2 {...fadeIn} className="text-3xl font-bold text-center mb-12">Our Values</motion.h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {values.map(({ icon: Icon, title, desc }, i) => (
                <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                  <Card className="h-full hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{title}</h3>
                      <p className="text-muted-foreground text-sm">{desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="py-16 container mx-auto px-4 text-center">
          <motion.div {...fadeIn} className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              To make premium quality natural and organic products accessible to every household in Bangladesh, supporting local farmers and honey collectors while promoting a healthier way of living.
            </p>
          </motion.div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
