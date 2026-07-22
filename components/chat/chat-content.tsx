"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { MessageCircle, Send, Bot, User } from "lucide-react"

interface Message {
  role: "user" | "assistant"
  content: string
}

export default function ChatContent() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm the Flare to Care assistant. I can help answer questions about IBD, diet phases, symptom management, and using this platform. How can I help you today?",
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSend() {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput("")
    setLoading(true)

    // Add user message
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])

    setTimeout(() => {
      const response = generateResponse(userMessage)
      setMessages((prev) => [...prev, { role: "assistant", content: response }])
      setLoading(false)
    }, 500)
  }

  function generateResponse(userInput: string): string {
    const input = userInput.toLowerCase()

    if (input.includes("white diet") || input.includes("white phase")) {
      return "The White Diet phase is for active flare-ups when you need to calm your intestines. Eat bland foods like yogurt, white rice, and fermented foods. Avoid spices except minimal salt and pepper. Focus on foods that are gentle on your stomach and track everything carefully in the diet tracker."
    }
    if (input.includes("yellow diet") || input.includes("yellow phase")) {
      return "The Yellow Diet phase is for recovery after a flare-up or near infusion dates. Include foods like rice, grains, and other gentle options. You're transitioning back to more variety but still being cautious. Monitor how you feel with each food."
    }
    if (input.includes("green diet") || input.includes("green phase")) {
      return 'The Green Diet phase is for remission when you can eat a wider variety of foods, including greens and vegetables. This is the "go" stage, but still avoid highly processed foods and excessive fried, sweet, sour, acidic, or salty items that could trigger a flare.'
    }
    if (input.includes("flare") || input.includes("flare-up")) {
      return "A flare-up is an episode of intense pain and symptoms. During a flare, switch to the White Diet phase, track all symptoms in the tracker, stay hydrated, and contact your healthcare provider. Rest is crucial. Document everything so you can identify potential triggers later."
    }
    if (input.includes("remission")) {
      return "Remission is a long period without flares unless triggered. During remission, you can often eat a wider variety of foods (Green Diet phase), but continue tracking to identify what works for you. Regular monitoring helps you stay in remission longer."
    }
    if (input.includes("pain")) {
      return "IBD can cause extreme stomach pain. Track your pain levels in the symptom tracker (1-10 scale) along with timing and triggers. If pain is severe or sudden, contact your doctor immediately. During high pain, consider switching to a more restrictive diet phase and ensure you're staying hydrated."
    }
    if (input.includes("remicade") || input.includes("infusion") || input.includes("medication")) {
      return "Many IBD patients receive anti-inflammatory medications like Remicade through infusions, typically every 8 weeks. Use the medication manager in the tracker to schedule your infusions and set reminders. Track how you feel before and after infusions to discuss with your doctor."
    }
    if (input.includes("crp") || input.includes("c-reactive")) {
      return "CRP (C-Reactive Protein) is a blood test that measures inflammation levels in your body. Higher CRP indicates more inflammation. Use the Reports section to track your CRP results over time and see trends. Share these charts with your doctor."
    }
    if (input.includes("fecal") || input.includes("calprotectin")) {
      return "Fecal calprotectin is a stool test that measures intestinal inflammation specifically. It's more specific to IBD than CRP. Track your results in the Reports section to monitor your disease activity. Increasing levels may indicate a flare coming."
    }
    if (input.includes("tracker") || input.includes("track symptom")) {
      return "Use the Symptom Tracker to log your daily symptoms including pain level (1-10), fatigue (1-10), bowel movements, and any blood present. This helps you and your doctor understand patterns. Access it from the Dashboard or Tracker page."
    }
    if (input.includes("diet log") || input.includes("food")) {
      return "The Diet Tracker lets you log meals with your current diet phase (Green/Yellow/White). Track food items, meal times, and any reactions. Over time, this helps identify trigger foods. You can also manage your food tolerance list to remember safe vs. risky foods."
    }
    if (input.includes("report") || input.includes("doctor")) {
      return "The Medical Report Generator (in Reports section) compiles your symptoms, diet, medications, and lab results into a printable document for your healthcare provider. This gives them a comprehensive view of your IBD management between appointments."
    }
    if (input.includes("crohn") || input.includes("ibd")) {
      return "Crohn's disease is an autoimmune condition causing inflammation in the intestines, typically between the small and large intestine. It affects 7+ million people globally. Symptoms include extreme stomach pain, fatigue, and nutrient absorption issues. Management includes medication, diet, and lifestyle modifications."
    }
    if (input.includes("colitis") || input.includes("ulcerative")) {
      return "Ulcerative Colitis causes painful ulcers in the intestines, primarily affecting the large intestine. Like Crohn's, it's a type of IBD. Treatment includes anti-inflammatory medications and diet management. Track your symptoms carefully to identify what triggers your symptoms."
    }
    if (input.includes("emergency") || input.includes("911") || input.includes("hospital")) {
      return "⚠️ If you are experiencing a medical emergency, CALL 911 or go to the nearest emergency room immediately. This chatbot cannot provide emergency medical assistance. Severe symptoms requiring immediate attention include: uncontrollable bleeding, severe dehydration, extreme pain, or signs of infection."
    }
    if (input.includes("lactose") || input.includes("dairy")) {
      return "Many IBD patients develop lactose intolerance. If you suspect this, try eliminating dairy for a few weeks and track your symptoms. Alternatives like lactose-free milk, almond milk, or oat milk can work well. Some fermented dairy like yogurt may be better tolerated."
    }
    if (input.includes("mediterranean")) {
      return "⚠️ WARNING: The Mediterranean diet is NOT suitable for everyone with IBD. Consult your doctor first. Some people start with a Mediterranean approach using plain, non-processed foods like plant-based items, olive oil, seafood, poultry, and basic herbs with NO spice. This is typically for those in better remission."
    }
    if (input.includes("trigger") || input.includes("food trigger")) {
      return "Common food triggers include fried foods, high-fat items, spicy foods, alcohol, caffeine, and raw vegetables. However, triggers are very individual. Use the Diet Tracker and Food Tolerance Manager to identify YOUR specific triggers over time. What bothers one person might be fine for another."
    }
    if (input.includes("travel") || input.includes("traveling")) {
      return "When traveling with IBD: research bathroom locations in advance, pack safe foods, bring extra medication, carry a medical card explaining your condition, know how to say 'bathroom' in local languages, and consider travel insurance. Check the Resources section for more detailed travel tips."
    }
    if (input.includes("stress") || input.includes("anxiety") || input.includes("cope")) {
      return "Stress doesn't cause IBD but can trigger flares. Coping strategies include: meditation, gentle yoga, breathing exercises, support groups, therapy, adequate sleep, and staying connected with others who understand. The Resources section has more information on wellness and coping strategies."
    }
    if (input.includes("help") || input.includes("what can you")) {
      return "I can help with:\n• Diet phases (Green/Yellow/White)\n• Symptom management\n• Medication information\n• Lab results (CRP, fecal calprotectin)\n• Platform features\n• General IBD information\n• Food triggers\n• Travel tips\n\nWhat would you like to know more about?"
    }

    return "I can help with questions about IBD management, diet phases (Green/Yellow/White), symptom tracking, medications, lab results, and platform features. What specific aspect would you like to know more about? Remember, I provide educational information only - always consult your healthcare provider for medical advice."
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-8">
          <MessageCircle className="h-16 w-16 text-purple-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold mb-4 text-gray-900">IBD Support Chatbot</h1>
          <p className="text-lg text-gray-700">Get answers about IBD management, diet phases, and platform features</p>
        </div>

        <Card className="border-purple-100 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
            <CardTitle className="text-gray-900 flex items-center gap-2">
              <Bot className="h-5 w-5 text-purple-600" />
              Chat Assistant
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[500px] overflow-y-auto p-6 space-y-4">
              {messages.map((message, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div
                    className={`p-2 rounded-full ${
                      message.role === "user" ? "bg-purple-600 text-white" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {message.role === "user" ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                  </div>
                  <div
                    className={`flex-1 p-4 rounded-lg ${
                      message.role === "user" ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-gray-200 text-gray-700">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div className="flex-1 p-4 rounded-lg bg-gray-100">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 p-4">
              <div className="flex gap-3">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      handleSend()
                    }
                  }}
                  placeholder="Ask about diet phases, symptoms, medications, or platform features..."
                  className="flex-1 resize-none text-gray-900"
                  rows={2}
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Send className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-gray-800 leading-relaxed">
            <strong className="text-gray-900">Medical Disclaimer:</strong> This chatbot provides educational information
            only and is NOT a substitute for professional medical advice. Always consult your healthcare provider for
            medical decisions. In emergencies, call 911 immediately.
          </p>
        </div>
      </div>
    </div>
  )
}
