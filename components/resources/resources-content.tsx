import { Book, Pill, Utensils, Heart, Plane, Stethoscope, TestTube, Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function ResourcesContent() {
  const resources = [
    {
      title: "Understanding IBD",
      icon: Book,
      items: [
        {
          name: "Crohn's Disease Overview",
          desc: "Autoimmune condition causing inflammation in intestines, typically between small and large intestine",
        },
        {
          name: "Ulcerative Colitis Overview",
          desc: "Painful ulcers in intestines, primarily affecting the large intestine",
        },
        { name: "Flare-ups vs Remission", desc: "Understanding the cycle of IBD symptoms and triggers" },
        { name: "7+ Million Affected Globally", desc: "Learn about the global IBD community and prevalence" },
      ],
    },
    {
      title: "Medical Terms",
      icon: Stethoscope,
      items: [
        { name: "Remission", desc: "Long period without flares unless triggered" },
        { name: "Flare-up", desc: "Episode of intense pain and symptoms" },
        { name: "Abscess", desc: "Collection of pus that can form in IBD patients" },
        { name: "Stricture/Constriction", desc: "Narrowing of the intestine due to inflammation" },
        { name: "Lactose Intolerance", desc: "Common secondary condition in IBD patients" },
        { name: "CRP (C-Reactive Protein)", desc: "Blood test measuring inflammation levels" },
        { name: "Fecal Calprotectin", desc: "Stool test measuring intestinal inflammation" },
      ],
    },
    {
      title: "Diet & Nutrition",
      icon: Utensils,
      items: [
        {
          name: "Mediterranean Diet",
          desc: "Plain non-processed foods: plant-based, olive oils, seafood, poultry, basic herbs, no spice",
        },
        { name: "Green Diet Phase", desc: "For remission - can eat a wider variety of foods including greens" },
        { name: "Yellow Diet Phase", desc: "Post-flare recovery - rice, grains, and gentle foods" },
        { name: "White Diet Phase", desc: "Active flare - yogurt, rice, fermented foods, minimal spices" },
        { name: "Foods to Avoid", desc: "High processed foods, excessive fried/sweet/sour/acidic/salty foods" },
        { name: "Trigger Food Tracking", desc: "How to identify and avoid your personal trigger foods" },
      ],
    },
    {
      title: "Medications & Treatment",
      icon: Pill,
      items: [
        { name: "Anti-inflammatory Medications", desc: "Medications like Remicade typically given every 8 weeks" },
        { name: "Biologics", desc: "Advanced treatments targeting specific immune responses" },
        { name: "Immunosuppressants", desc: "Medications to reduce immune system activity" },
        { name: "Infusion Schedule", desc: "Understanding and tracking your treatment timeline" },
        { name: "Medication Side Effects", desc: "What to expect and when to contact your doctor" },
      ],
    },
    {
      title: "Testing & Procedures",
      icon: TestTube,
      items: [
        { name: "Colonoscopy", desc: "Visual examination of the colon and intestines" },
        { name: "Endoscopy", desc: "Examination of the upper digestive tract" },
        { name: "Blood Tests", desc: "Monitoring inflammation markers and nutrient levels" },
        { name: "Stool Tests", desc: "Measuring intestinal inflammation and infections" },
        { name: "CT/MRI Scans", desc: "Imaging to assess disease extent and complications" },
      ],
    },
    {
      title: "Coping & Wellness",
      icon: Heart,
      items: [
        { name: "Managing Fatigue", desc: "Strategies for dealing with extreme tiredness" },
        { name: "Pain Management", desc: "Techniques beyond medication for comfort" },
        { name: "Mental Health", desc: "Addressing anxiety and depression related to chronic illness" },
        { name: "Support Groups", desc: "Connecting with others who understand your journey" },
        { name: "Stress Reduction", desc: "Mindfulness and relaxation techniques" },
        { name: "Camp Oasis", desc: "IBD camp for connecting with other patients" },
      ],
    },
    {
      title: "Traveling with IBD",
      icon: Plane,
      items: [
        { name: "Packing Essentials", desc: "Medications, bathroom access cards, dietary needs" },
        { name: "Airport Security", desc: "Navigating TSA with medical supplies and infusion equipment" },
        { name: "Finding Facilities", desc: "Apps and resources for locating restrooms abroad" },
        { name: "International Travel", desc: "Managing medications and dietary restrictions overseas" },
        { name: "Travel Insurance", desc: "Coverage for pre-existing conditions" },
      ],
    },
    {
      title: "Community & Support",
      icon: Users,
      items: [
        { name: "Crohn's & Colitis Foundation", desc: "Leading research and advocacy organization" },
        { name: "Our Donation Mission", desc: "15% of net revenue supports IBD research" },
        { name: "Patient Stories", desc: "Real experiences from the IBD community" },
        { name: "Camp Oasis Partnership", desc: "Supporting young adults with IBD in Georgia" },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">Educational Resources</h1>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto leading-relaxed">
            Comprehensive information to help you understand and manage your IBD journey. Knowledge is power when living
            with chronic illness.
          </p>
        </div>

        <div className="space-y-8">
          {resources.map((category, idx) => {
            const Icon = category.icon
            return (
              <Card key={idx} className="border-purple-100 hover:shadow-lg transition-shadow">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                  <CardTitle className="flex items-center gap-3 text-gray-900">
                    <Icon className="h-6 w-6 text-purple-600" />
                    {category.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    {category.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="p-4 bg-gray-50 rounded-lg hover:bg-purple-50 transition-colors">
                        <h3 className="font-semibold text-gray-900 mb-2">{item.name}</h3>
                        <p className="text-sm text-gray-700 leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="mt-12 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-gray-800 leading-relaxed">
            <strong className="text-gray-900">Medical Disclaimer:</strong> This information is for educational purposes
            only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the
            advice of your doctor or other qualified health provider with any questions you may have regarding IBD.
          </p>
        </div>
      </div>
    </div>
  )
}
