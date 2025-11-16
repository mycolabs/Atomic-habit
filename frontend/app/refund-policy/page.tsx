import { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Refund Policy | Atomic Habits",
  description: "Refund policy for Atomic Habits",
};

/**
 * Refund Policy page
 */
export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-t-lg -m-6 mb-4 p-6">
            <CardTitle className="text-4xl font-bold">Refund Policy</CardTitle>
            <CardDescription className="text-indigo-100 text-lg">
              Last updated: {new Date().toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <section>
              <h2 className="text-2xl font-bold mb-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Free Service
              </h2>
              <p className="text-gray-700 leading-relaxed">
                Atomic Habits is currently offered as a free service. As such, there are no
                refunds applicable at this time.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Future Paid Features
              </h2>
              <p className="text-gray-700 leading-relaxed">
                If we introduce paid features in the future, refunds will be handled on a
                case-by-case basis. Generally:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-gray-700 ml-4">
                <li>Refunds requested within 30 days of purchase will be considered</li>
                <li>Refunds may be issued for technical issues preventing service use</li>
                <li>Refunds will be processed to the original payment method</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Contact
              </h2>
              <p className="text-gray-700 leading-relaxed">
                For refund inquiries, please contact us at{" "}
                <a href="/contact" className="text-indigo-600 hover:underline">
                  our contact page
                </a>
                .
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

