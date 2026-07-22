export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 text-gray-900 text-center">Privacy Policy</h1>
        <p className="text-center text-gray-600 mb-8">Effective Date: October 7, 2025</p>

        <div className="bg-white rounded-lg shadow-lg p-8 space-y-6 text-gray-800">
          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">1. Information We Collect</h2>
            <p className="leading-relaxed mb-3">To provide you with comprehensive IBD management tools, we collect:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-gray-900">Account Information:</strong> Email address, name, date of birth
              </li>
              <li>
                <strong className="text-gray-900">Health Data:</strong> Symptom logs, dietary intake, medication
                schedules, lab results
              </li>
              <li>
                <strong className="text-gray-900">Usage Data:</strong> How you interact with the platform to improve
                user experience
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">2. How We Use Your Information</h2>
            <p className="leading-relaxed mb-3">Your data is used to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide symptom tracking and health management tools</li>
              <li>Generate medical reports for your healthcare providers</li>
              <li>Analyze patterns in your symptoms and diet</li>
              <li>Improve platform functionality and user experience</li>
              <li>Send important updates about your account or the platform</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">3. Data Security Measures</h2>
            <p className="leading-relaxed mb-3">We implement industry-standard security practices:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-gray-900">Encryption at Rest:</strong> AES 256-bit encryption for stored data
              </li>
              <li>
                <strong className="text-gray-900">Encryption in Transit:</strong> TLS 1.2+ for all data transmission
              </li>
              <li>
                <strong className="text-gray-900">Access Controls:</strong> Strict user authentication and authorization
              </li>
              <li>
                <strong className="text-gray-900">Row Level Security:</strong> Database policies ensure users only see
                their own data
              </li>
              <li>
                <strong className="text-gray-900">Regular Backups:</strong> Automated backups to prevent data loss
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">4. Your Rights</h2>
            <p className="leading-relaxed mb-3">You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong className="text-gray-900">Access:</strong> View all your personal and health data at any time
              </li>
              <li>
                <strong className="text-gray-900">Amend:</strong> Correct or update your information
              </li>
              <li>
                <strong className="text-gray-900">Delete:</strong> Request deletion of your account and all associated
                data
              </li>
              <li>
                <strong className="text-gray-900">Export:</strong> Download your data in a portable format
              </li>
              <li>
                <strong className="text-gray-900">Restrict:</strong> Limit how your data is used
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">5. Data Sharing</h2>
            <p className="leading-relaxed mb-3">
              <strong className="text-gray-900">We do NOT sell your data.</strong> We only share information:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>When you generate a medical report to share with your doctor</li>
              <li>If required by law or to protect safety</li>
              <li>With service providers who help operate the platform (under strict confidentiality)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">6. Cookies & Tracking</h2>
            <p className="leading-relaxed">
              We use cookies to maintain your login session and improve user experience. Advertisement partners may use
              cookies for ad delivery. You can control cookie preferences in your browser settings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">7. Local Data Storage</h2>
            <p className="leading-relaxed">
              All health and symptom data is stored locally on your device in a self-contained environment. We do not transmit or store your personal health information on external servers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">8. Children's Privacy</h2>
            <p className="leading-relaxed">
              Our service is available to users of all ages, including minors with parental consent. Parents or
              guardians should supervise minor users' accounts and tracking activity.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3 text-gray-900">9. Contact Us</h2>
            <p className="leading-relaxed">
              For privacy questions or to exercise your rights:
              <br />
              <strong className="text-gray-900">Email:</strong> hitanmaykirani@gmail.com
              <br />
              <strong className="text-gray-900">Support:</strong> atul.kuchi@gmail.com
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
