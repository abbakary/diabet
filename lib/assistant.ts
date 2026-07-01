// Lightweight, rule-based diabetes knowledge assistant.
// Runs entirely client-side so the assistant works without any external API.

export interface QuickPrompt {
  label: string
  prompt: string
}

export const quickPrompts: QuickPrompt[] = [
  { label: "Lower Blood Sugar", prompt: "How can I lower my blood sugar?" },
  { label: "Diabetes Symptoms", prompt: "What are common diabetes symptoms?" },
  { label: "Exercise Tips", prompt: "What exercise is good for diabetics?" },
  { label: "Good Foods", prompt: "What foods are good for diabetics?" },
]

interface Topic {
  keywords: string[]
  answer: string
}

const topics: Topic[] = [
  {
    keywords: ["food", "eat", "diet", "meal", "nutrition"],
    answer:
      "For diabetics, it's best to focus on:\n\n• Whole grains like brown rice and oats\n• Leafy greens like spinach and kale\n• Lean proteins such as chicken, fish, and tofu\n• Fresh fruits like berries and apples\n\nTry to limit sugary drinks, refined carbs, and highly processed snacks. Pairing carbs with protein or fiber helps slow sugar absorption.",
  },
  {
    keywords: ["lower", "reduce", "high blood sugar", "bring down", "control sugar"],
    answer:
      "To help lower blood sugar:\n\n• Stay hydrated with water\n• Take a 10–15 minute walk after meals\n• Choose high-fiber, low-glycemic foods\n• Take medications exactly as prescribed\n• Manage stress and aim for 7–8 hours of sleep\n\nIf your readings are consistently above 250 mg/dL, contact your care team.",
  },
  {
    keywords: ["symptom", "signs", "feel"],
    answer:
      "Common diabetes symptoms include:\n\n• Increased thirst and frequent urination\n• Unusual fatigue\n• Blurred vision\n• Slow-healing cuts or sores\n• Tingling or numbness in hands/feet\n\nIf you notice several of these, it's worth discussing with your doctor.",
  },
  {
    keywords: ["exercise", "workout", "activity", "active", "walk"],
    answer:
      "Great exercises for diabetics:\n\n• Brisk walking (aim for 30 min/day)\n• Swimming or cycling for low-impact cardio\n• Light strength training 2x per week\n• Stretching or yoga for flexibility\n\nCheck your blood sugar before and after exercise, and keep a fast-acting carb on hand in case of lows.",
  },
  {
    keywords: ["a1c", "hba1c", "hemoglobin"],
    answer:
      "HbA1c reflects your average blood sugar over 2–3 months. General targets:\n\n• Below 5.7% — normal\n• 5.7%–6.4% — prediabetes\n• 6.5% or higher — diabetes\n\nMany people with diabetes aim for an HbA1c under 7%, but your doctor will set a personal goal.",
  },
  {
    keywords: ["insulin", "injection", "dose"],
    answer:
      "Insulin helps move glucose from your blood into your cells. Tips:\n\n• Rotate injection sites to avoid skin changes\n• Store unopened insulin in the fridge\n• Never skip a dose without consulting your doctor\n• Watch for signs of low blood sugar (shakiness, sweating)\n\nAlways follow the dosing plan your care team gave you.",
  },
  {
    keywords: ["blood pressure", "hypertension"],
    answer:
      "Blood pressure matters for diabetics because it raises heart and kidney risk. A common target is below 140/90 mmHg (your doctor may set lower). Reduce salt, stay active, limit alcohol, and take prescribed medication consistently.",
  },
  {
    keywords: ["weight", "bmi", "lose"],
    answer:
      "Even a 5–7% weight reduction can meaningfully improve blood sugar control. Focus on sustainable habits: balanced portions, more vegetables, regular movement, and adequate sleep. A BMI between 18.5 and 24.9 is generally considered healthy.",
  },
]

export function getAssistantReply(message: string): string {
  const text = message.toLowerCase()
  const match = topics.find((t) => t.keywords.some((k) => text.includes(k)))
  if (match) return match.answer

  if (/\b(hi|hello|hey)\b/.test(text)) {
    return "Hi! I'm Oliana, your diabetes assistant. Ask me about food, blood sugar, exercise, medications, or anything related to managing diabetes."
  }
  if (text.includes("thank")) {
    return "You're welcome! Remember, I'm here for general guidance — always follow your doctor's advice for medical decisions."
  }

  return "I can help with general diabetes guidance — try asking about foods to eat, lowering blood sugar, exercise, HbA1c, insulin, or blood pressure. For specific medical concerns, please consult your care team."
}
