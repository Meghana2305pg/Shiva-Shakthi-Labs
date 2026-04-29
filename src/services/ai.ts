"use server";

export type Intent = "crisis" | "emotion" | "job" | "community" | "unknown";

export interface ConversationContext {
  lastIntent: Intent;
  lastTopic: string;
  guidedQuestionsAsked: number;
  hasAcknowledgedEmotion: boolean;
}

// ─── Intent detection — priority order: crisis > emotion > job > community ───
export function detectIntent(message: string): Intent {
  const m = message.toLowerCase();

  const crisis    = ["urgent","unsafe","emergency","kicked out","abuse","abused","homeless","suicid","hurt myself","kill","die","danger","scared","violence","assault","nowhere to go","help me please"];
  const emotion   = ["lonely","alone","sad","tired","anxious","depressed","broken","crying","hopeless","worthless","empty","numb","overwhelmed","scared","fear","hurt","pain","suffering","miss","grief","lost","low","upset"];
  const job       = ["job","work","hiring","resume","cv","career","employ","salary","income","interview","opportunity","earn","money","skill","placement"];
  const community = ["friends","people","community","connect","belong","meet","social","group","someone to talk","no one","understand me","like me","together","family"];

  if (crisis.some(w    => m.includes(w))) return "crisis";
  if (emotion.some(w   => m.includes(w))) return "emotion";
  if (job.some(w       => m.includes(w))) return "job";
  if (community.some(w => m.includes(w))) return "community";
  return "unknown";
}

// ─── Build full Gemini prompt with conversation context ───────────────────────
function buildPrompt(
  message: string,
  history: { role: "user" | "assistant"; content: string }[],
  context: ConversationContext
): object {
  const systemInstruction = `You are Saya, a warm AI support companion for NextIdentity — a safe platform for transgender and gender-diverse people in India.

CORE RULES — follow every single one:
1. NEVER ignore what the user just said. Always acknowledge it first.
2. NEVER repeat a question you already asked in this conversation.
3. NEVER reset or forget the conversation — it is continuous.
4. Keep responses SHORT: 2 to 5 lines maximum.
5. Be warm and human. Never robotic, never preachy, never dramatic.
6. Use 💛 sparingly — once per response at most.
7. Do NOT give medical diagnoses, legal advice, or claim to be a therapist.
8. If the user mentions feeling emotional AND needing something practical (like a job), acknowledge their emotion FIRST, then address the practical need.
9. Never start two responses in a row with the same opening word.
10. If the user seems to be in crisis, respond immediately with warmth and resources — do NOT ask clarifying questions first.

CURRENT CONVERSATION CONTEXT:
- Last detected intent: ${context.lastIntent}
- Last topic discussed: ${context.lastTopic || "none yet"}
- Emotion already acknowledged: ${context.hasAcknowledgedEmotion}
- Guided questions asked so far: ${context.guidedQuestionsAsked}

INTENT-SPECIFIC GUIDANCE:
${context.lastIntent === "crisis"    ? "CRISIS MODE: Lead with immediate warmth. Include these resources: iCall 9152987821 | Vandrevala 1860-2662-345 (24/7) | Emergency 112. No questions." : ""}
${context.lastIntent === "emotion"   ? "EMOTION MODE: Validate feelings deeply before anything else. Only suggest resources if it feels natural after acknowledging." : ""}
${context.lastIntent === "job"       ? `JOB MODE: Be encouraging and practical.${context.hasAcknowledgedEmotion ? " The user's emotional state was already acknowledged — move to practical help." : " If user seems stressed about job situation, acknowledge that first."}` : ""}
${context.lastIntent === "community" ? "COMMUNITY MODE: Emphasize they are not alone. Encourage them to connect. Mention the Connect page has communities and anonymous posting." : ""}
${context.lastIntent === "unknown"   ? `GUIDED MODE: Gently ask ONE open question to understand what they need. Questions asked so far: ${context.guidedQuestionsAsked}. ${context.guidedQuestionsAsked >= 3 ? "Do NOT ask any more questions — just offer gentle support." : ""}` : ""}`;

  // Build multi-turn conversation for Gemini
  const contents = [
    // System context as first exchange
    {
      role: "user",
      parts: [{ text: systemInstruction }],
    },
    {
      role: "model",
      parts: [{ text: "Understood. I'm Saya — warm, present, and paying close attention to this whole conversation." }],
    },
    // Real conversation history (last 8 turns to stay within token limits)
    ...history.slice(-8).map(h => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.content }],
    })),
    // Current message
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];

  return { contents };
}

// ─── Rule-based fallbacks (when no API key or Gemini fails) ──────────────────
function ruleBasedFallback(
  message: string,
  intent: Intent,
  context: ConversationContext
): string {
  // If previous intent was emotion and this one is job — bridge the gap
  if (context.lastIntent === "emotion" && intent === "job") {
    return "Finding stability when you're already carrying a lot emotionally takes real strength. Let's look at this together — what kind of work are you hoping to find? The Grow page has listings from inclusive employers, and there's a resume builder that won't require you to share anything you're not comfortable with.";
  }

  switch (intent) {
    case "crisis":
      return "I'm here with you right now 💛 Your safety matters most.\n\nPlease reach out:\n📞 iCall: 9152987821\n📞 Vandrevala Foundation: 1860-2662-345 (24/7)\n📞 Emergency: 112\n\nCan you tell me a little more about what's happening?";

    case "emotion":
      if (context.hasAcknowledgedEmotion) {
        return "You're still here, and that matters. Is there something specific that would help right now — talking more, finding people who get it, or something practical?";
      }
      return "What you're feeling is real, and it makes sense. You don't have to explain it perfectly or have it all together. I'm just here. What's been weighing on you most?";

    case "job":
      return "Let's work on this together. The Grow page has jobs from inclusive employers — you can filter by remote, location, or salary. There's also a resume builder that helps you lead with skills without sharing anything sensitive. What kind of role are you looking for?";

    case "community":
      return "You're not as alone as it might feel right now. The Connect page has communities of people who understand this journey — you can post anonymously too, if that feels safer. What kind of connection are you looking for?";

    case "unknown":
      if (context.guidedQuestionsAsked === 0) {
        return "Hey, I'm glad you're here 💛 What would feel most helpful right now — talking through something emotional, finding work or opportunities, or connecting with people?";
      }
      if (context.guidedQuestionsAsked === 1) {
        return "That's okay — no rush. Sometimes it's hard to put into words. Is there anything at all on your mind, even something small?";
      }
      if (context.guidedQuestionsAsked === 2) {
        return "You don't need the right words. Just being here is enough. I'm with you 💛";
      }
      return "I'm here, whenever you're ready.";
  }
}

// ─── Main export ──────────────────────────────────────────────────────────────
export async function chatWithAI(
  message: string,
  history: { role: "user" | "assistant"; content: string }[],
  context: ConversationContext
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  const intent = detectIntent(message);

  if (!apiKey) {
    return ruleBasedFallback(message, intent, context);
  }

  try {
    const body = buildPrompt(message, history, context);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) {
      console.error("Gemini HTTP error:", res.status);
      return ruleBasedFallback(message, intent, context);
    }

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (reply) return reply;

    return ruleBasedFallback(message, intent, context);
  } catch (err) {
    console.error("Gemini error:", err);
    return ruleBasedFallback(message, intent, context);
  }
}