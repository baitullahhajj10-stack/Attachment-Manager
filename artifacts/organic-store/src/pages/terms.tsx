import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function TermsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Terms & Conditions</h1>
          <p className="text-muted-foreground mb-6"><span className="bangla">ব্যবহারের শর্তাবলী</span> | Last updated: March 2024</p>

          <div className="space-y-8 text-muted-foreground">
            <section>
              <h2 className="text-xl font-semibold mb-4 text-foreground">1. Acceptance of Terms</h2>
              <p>By accessing and placing orders on Sundarban Organic's website, you accept and agree to be bound by these terms and conditions.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-foreground">2. Products & Pricing</h2>
              <p>All prices are listed in Bangladeshi Taka (BDT). Prices may change without prior notice. We reserve the right to refuse or cancel orders if pricing errors occur. Product images are for illustration purposes; actual products may vary slightly.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-foreground">3. Orders & Payment</h2>
              <p>We currently accept Cash on Delivery (COD) only. Orders are subject to product availability. We may contact you to confirm your order before processing. We reserve the right to cancel orders that appear fraudulent.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-foreground">4. Delivery</h2>
              <p>Delivery times are estimates and not guaranteed. We are not responsible for delays caused by courier services, natural disasters, or other circumstances beyond our control. Risk passes to the customer upon delivery.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-foreground">5. Product Use</h2>
              <p>Our natural products are for general wellness use. They are not intended to diagnose, treat, cure, or prevent any disease. Consult a healthcare professional before use if you have medical conditions or are pregnant/nursing.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-foreground">6. Intellectual Property</h2>
              <p>All content on this website including text, images, and logos are the property of Sundarban Organic. Unauthorized use or reproduction is prohibited.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-foreground">7. Governing Law</h2>
              <p>These terms are governed by the laws of Bangladesh. Any disputes shall be subject to the jurisdiction of courts in Dhaka, Bangladesh.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-foreground">8. Contact</h2>
              <p>For questions about these terms, contact us at info@sundarbonorganic.com</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
