export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 text-gray-900 text-center">Terms of Service</h1>
        <p className="text-center text-gray-600 mb-8">Effective Date: October 7, 2025</p>

        <div className="bg-white rounded-lg shadow-lg p-8 space-y-6 text-gray-800">
          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">1. Medical Disclaimer</h2>
            <p className="leading-relaxed">
              Flare to Care is an <strong className="text-gray-900">informational tool</strong> designed to help you
              organize and track your health data. It is <strong className="text-gray-900">NOT a substitute</strong> for
              professional medical advice, diagnosis, or treatment. The information and tracking tools provided here are
              intended to support, not replace, the relationship that exists between a patient and their physician.
            </p>
            <div className="bg-red-50 border border-red-200 p-4 mt-4 rounded-lg">
              <p className="text-red-800 font-semibold">
                EMERGENCY WARNING: If you are experiencing a medical emergency, call 911 or go to the nearest emergency
                room immediately. Do NOT rely on this website for emergency medical assistance.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">2. No Doctor-Patient Relationship</h2>
            <p className="leading-relaxed">
              Use of this website does{" "}
              <strong className="text-gray-900">NOT create a doctor-patient relationship</strong>. Always seek the
              advice of your doctor or other qualified health provider with any questions you may have regarding IBD or
              any medical condition. Never disregard professional medical advice or delay in seeking it because of
              something you have recorded or read on this website.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">3. Revenue Model & Charitable Donations</h2>
            <p className="leading-relaxed mb-3">
              Flare to Care operates as a <strong className="text-gray-900">social enterprise</strong> with an ad-based
              revenue model. We donate <strong className="text-gray-900">15% of net revenue</strong> to the Crohn's &
              Colitis Foundation to support critical IBD research and patient programs.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">4. Data Protection & Privacy</h2>
            <p className="leading-relaxed mb-3">We take your health information seriously:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-gray-900">Encryption:</strong> AES 256-bit encryption at rest, TLS 1.2+ in
                transit
              </li>
              <li>
                <strong className="text-gray-900">Access Rights:</strong> You have the right to access, amend, and
                delete your PHI (Protected Health Information)
              </li>
              <li>
                <strong className="text-gray-900">Data Ownership:</strong> Your health data belongs to you
              </li>
              <li>
                <strong className="text-gray-900">No Selling:</strong> We never sell your personal or health information
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">5. Free Service</h2>
            <p className="leading-relaxed">
              Flare to Care is <strong className="text-gray-900">free to use</strong> for all patients. Our ad-based
              model ensures the platform remains accessible to everyone in the IBD community, regardless of financial
              circumstances.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">6. Governing Law</h2>
            <p className="leading-relaxed">
              These Terms of Service are governed by the laws of the{" "}
              <strong className="text-gray-900">State of Georgia</strong>. Any disputes shall be resolved in courts
              located in <strong className="text-gray-900">Cumming, Georgia</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">7. Contact Information</h2>
            <p className="leading-relaxed">
              For questions about these Terms of Service:
              <br />
              <strong className="text-gray-900">Email:</strong> hitanmaykirani@gmail.com
              <br />
              <strong className="text-gray-900">Support:</strong> atul.kuchi@gmail.com
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">8. Changes to Terms</h2>
            <p className="leading-relaxed">
              We reserve the right to modify these terms at any time. Continued use of the platform after changes
              constitutes acceptance of the updated terms. We will notify users of significant changes via email or
              platform notifications.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
