import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function RefundPolicyPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Return & Refund Policy</h1>
          <p className="text-muted-foreground mb-6"><span className="bangla">রিটার্ন ও রিফান্ড নীতি</span> | Last updated: March 2024</p>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold mb-4 text-primary">Return Window</h2>
              <p className="text-muted-foreground">You may request a return or replacement within <strong>48 hours</strong> of receiving your order. After this window, we cannot accept return requests except in cases of damaged or defective products.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-primary">Eligible for Return</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Products received in damaged condition</li>
                <li>Wrong product delivered</li>
                <li>Product that doesn't match the description</li>
                <li>Expired products (very unlikely but covered)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-primary">Not Eligible for Return</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Products opened or partially used</li>
                <li>Change of mind returns</li>
                <li>Products returned after 48 hours</li>
                <li>Misuse or mishandling by customer</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-primary">How to Return</h2>
              <ol className="list-decimal pl-6 text-muted-foreground space-y-2">
                <li>Contact us via WhatsApp within 48 hours of receiving the product</li>
                <li>Share clear photos of the issue</li>
                <li>Our team will verify and approve the return request</li>
                <li>Arrange pickup or drop-off as instructed</li>
                <li>Refund/replacement processed within 3-5 business days</li>
              </ol>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-primary">Refund Method</h2>
              <p className="text-muted-foreground">Since we operate on Cash on Delivery, refunds are processed via bKash or Nagad mobile banking. Please have your mobile banking information ready when contacting us.</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
