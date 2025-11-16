import { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Shipping Policy | Atomic Habits",
  description: "Shipping policy for Atomic Habits",
};

/**
 * Shipping Policy page
 */
export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-t-lg -m-6 mb-4 p-6">
            <CardTitle className="text-4xl font-bold">Shipping Policy</CardTitle>
            <CardDescription className="text-indigo-100 text-lg">
              Last updated: {new Date().toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <section>
              <h2 className="text-2xl font-bold mb-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Digital Service
              </h2>
              <p className="text-gray-700 leading-relaxed">
                Atomic Habits is a digital web application service. We do not ship any physical
                products. All services are delivered electronically through your web browser or
                mobile device.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Instant Access
              </h2>
              <p className="text-gray-700 leading-relaxed">
                Upon account creation, you have immediate access to all features of Atomic Habits.
                There are no shipping delays or delivery times associated with our service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Future Physical Products
              </h2>
              <p className="text-gray-700 leading-relaxed">
                If we introduce physical products in the future, shipping information will be
                updated here. Currently, all services are digital and require no shipping.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

