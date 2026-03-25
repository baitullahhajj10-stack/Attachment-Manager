import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto prose prose-slate">
          <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
          <p className="text-muted-foreground mb-6">Last updated: March 2024</p>
          
          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">1. Information We Collect</h2>
            <p className="text-muted-foreground">When you place an order with Sundarban Organic, we collect your name, phone number, delivery address, and order details. This information is used solely to process and deliver your order.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">2. How We Use Your Information</h2>
            <p className="text-muted-foreground">Your personal information is used to: process orders, arrange delivery, communicate about your order status, and improve our service. We do not sell or share your data with third parties for marketing purposes.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">3. Data Security</h2>
            <p className="text-muted-foreground">We take reasonable measures to protect your personal information. Your data is stored securely and accessed only by authorized personnel for order processing purposes.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">4. WhatsApp Communication</h2>
            <p className="text-muted-foreground">If you contact us via WhatsApp, your messages are processed through WhatsApp's platform and are subject to WhatsApp's privacy policy as well.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">5. Cookies</h2>
            <p className="text-muted-foreground">We use browser local storage to maintain your shopping cart. No tracking cookies are used for advertising purposes.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">6. Contact Us</h2>
            <p className="text-muted-foreground">For any privacy-related questions, please contact us at info@sundarbonorganic.com or via WhatsApp.</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
