import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function HIPAAPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-purple-600 hover:text-purple-700 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
        <h1 className="text-4xl font-bold mb-8 text-gray-900 text-center">HIPAA Compliance Statement</h1>
        <p className="text-center text-gray-600 mb-8">Effective Date: October 7, 2025</p>

        {/* Important Notice */}
        <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-3 text-gray-900 text-center">
            Important Notice: Local Data Isolation
          </h2>
          <p className="text-gray-800 leading-relaxed mb-4">
            <strong className="text-gray-900">Flare to Care is configured for local-only execution.</strong> Your data is stored directly on your computer's local drive and is not sent to any cloud database.
          </p>
          <div className="bg-white border border-yellow-400 rounded p-4">
            <p className="text-gray-800 leading-relaxed mb-3">
              <strong className="text-gray-900">Local Isolation:</strong> Your database is stored locally in `db.json` on your device. Your medical records, symptoms, diet logs, and medications never leave your local environment.
            </p>
            <p className="text-gray-800 leading-relaxed">
              <strong className="text-gray-900">Data Access:</strong> Since the database is stored locally, only you have access to it. We treat all patient data with the utmost confidentiality and never share or sell information.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 space-y-6 text-gray-800">
          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">1. Our Commitment to Your Privacy</h2>
            <p className="leading-relaxed">
              At Flare to Care, we are deeply committed to protecting your health information. As we grow and develop
              this platform, achieving full HIPAA compliance is a top priority. We are transparent about our current
              status and the steps we're taking to ensure your data is secure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">2. Current Security Measures</h2>
            <p className="leading-relaxed mb-3">
              While running in local mode, we emphasize these security practices:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-gray-900">Local-First Storage:</strong> Data is kept offline in your workspace directory
              </li>
              <li>
                <strong className="text-gray-900">Encryption at Rest:</strong> We recommend securing your drive using BitLocker or standard OS disk encryption
              </li>
              <li>
                <strong className="text-gray-900">No Network Transmission:</strong> Zero health data is sent over the Internet, eliminating transit risks
              </li>
              <li>
                <strong className="text-gray-900">Access Controls:</strong> Access is limited to anyone with access to your local machine
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">3. Protected Health Information (PHI)</h2>
            <p className="leading-relaxed mb-3">We collect and store the following PHI to provide our services:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Personal identifiers (name, email, date of birth)</li>
              <li>Symptom logs and health status</li>
              <li>Dietary intake and food tolerances</li>
              <li>Medication schedules and infusion dates</li>
              <li>Laboratory test results (CRP, fecal calprotectin, etc.)</li>
              <li>Medical reports generated for healthcare providers</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">4. Your Rights Under HIPAA Principles</h2>
            <p className="leading-relaxed mb-3">
              Even as we work toward full compliance, we honor HIPAA's patient rights:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-gray-900">Right to Access:</strong> View all your health information at any time
              </li>
              <li>
                <strong className="text-gray-900">Right to Amend:</strong> Correct inaccurate information
              </li>
              <li>
                <strong className="text-gray-900">Right to Delete:</strong> Request deletion of your account and all
                data
              </li>
              <li>
                <strong className="text-gray-900">Right to Export:</strong> Download your complete health record
              </li>
              <li>
                <strong className="text-gray-900">Right to Restrict:</strong> Control how your information is used
              </li>
              <li>
                <strong className="text-gray-900">Right to Confidentiality:</strong> Expect your data to remain private
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">5. Limitations & Disclosures</h2>
            <p className="leading-relaxed mb-3">We only share your PHI in these situations:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>When you generate a medical report to share with your doctor (your choice)</li>
              <li>If required by law or court order</li>
              <li>To prevent serious harm to you or others (emergency situations only)</li>
            </ul>
            <p className="leading-relaxed mt-3">
              <strong className="text-gray-900">We NEVER sell your health information for any reason.</strong>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">6. Administrative Access</h2>
            <p className="leading-relaxed">
              Platform administrators (hitanmaykirani@gmail.com and atul.kuchi@gmail.com) have technical access to the
              database for maintenance, troubleshooting, and platform improvements. We maintain strict internal policies
              against unauthorized viewing of patient data and only access health information when necessary for
              technical support or at a user's explicit request.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">7. Path to Full HIPAA Compliance</h2>
            <p className="leading-relaxed mb-3">We are actively working toward full HIPAA compliance by:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Upgrading to HIPAA-compliant hosting infrastructure with BAAs</li>
              <li>Implementing comprehensive audit logging</li>
              <li>Conducting regular security assessments</li>
              <li>Developing formal policies and procedures</li>
              <li>Training staff on HIPAA requirements</li>
              <li>Establishing incident response protocols</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">8. Breach Notification</h2>
            <p className="leading-relaxed">
              In the unlikely event of a data breach affecting your health information, we will notify you within 60
              days as required by HIPAA breach notification rules. Notification will include what happened, what
              information was involved, and steps you can take to protect yourself.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">9. Contact & Complaints</h2>
            <p className="leading-relaxed mb-3">For questions about our privacy practices or to file a complaint:</p>
            <p className="leading-relaxed">
              <strong className="text-gray-900">Privacy Officer:</strong> hitanmaykirani@gmail.com
              <br />
              <strong className="text-gray-900">Support:</strong> atul.kuchi@gmail.com
              <br />
              <strong className="text-gray-900">Location:</strong> Cumming, Georgia
            </p>
            <p className="leading-relaxed mt-3">
              You also have the right to file a complaint with the U.S. Department of Health and Human Services Office
              for Civil Rights if you believe your privacy rights have been violated.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">10. Updates to This Statement</h2>
            <p className="leading-relaxed">
              We will update this HIPAA Compliance Statement as we implement new security measures and achieve full
              compliance. We will notify users of significant changes via email and platform notifications.
            </p>
          </section>
        </div>

        {/* Final Disclaimer */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mt-8">
          <p className="text-gray-800 leading-relaxed text-center">
            <strong className="text-gray-900">
              By using Flare to Care, you acknowledge that you have read and understood this HIPAA Compliance Statement
              and the current limitations of the platform.
            </strong>{" "}
            We appreciate your trust as we build a secure, compliant platform for the IBD community.
          </p>
        </div>
      </div>
    </div>
  )
}
