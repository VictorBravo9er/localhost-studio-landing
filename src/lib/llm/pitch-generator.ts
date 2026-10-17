import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || "";

export const genAI = apiKey ? new GoogleGenAI({ apiKey }) : null;

export interface PitchContext {
  company_name: string;
  owner_name?: string;
  business_type: string;
  location: string;
  has_website: boolean;
  current_website_url?: string;
  notes_and_pain_points?: string;
}

export async function generateOutboundPitch(context: PitchContext): Promise<{
  pitch_angle: "new_website_creation" | "modernization_and_upkeep";
  subject: string;
  body: string;
  model: string;
}> {
  const pitch_angle = context.has_website ? "modernization_and_upkeep" : "new_website_creation";
  const modelName = "gemini-2.5-flash";

  if (!genAI) {
    // Deterministic fallback generator if no API key is set yet
    if (!context.has_website) {
      return {
        pitch_angle: "new_website_creation",
        model: "deterministic-engine",
        subject: `Elevating ${context.company_name}'s web presence & local footfall`,
        body: `Hi ${context.owner_name || "there"},\n\nWe noticed that ${context.company_name} in ${context.location} doesn't currently have a dedicated, mobile-optimized website for customers to explore your offerings and get directions easily.\n\nAt R&V Studio, we build blazing-fast, custom websites for local ${context.business_type} businesses designed specifically to rank on Google Maps and convert local visitors into loyal clients.\n\nWould you be open to a quick 10-minute chat or seeing a complimentary interactive mockup we put together for ${context.company_name}?\n\nBest regards,\nRickSnap & VictorBravo9er\nR&V Studio (rvstudio.site)`,
      };
    } else {
      return {
        pitch_angle: "modernization_and_upkeep",
        model: "deterministic-engine",
        subject: `Performance & modern revamp proposal for ${context.company_name}`,
        body: `Hi ${context.owner_name || "there"},\n\nWe reviewed ${context.company_name}'s current website (${context.current_website_url || "online presence"})${context.notes_and_pain_points ? ` and noticed a few quick wins around ${context.notes_and_pain_points}` : ""}.\n\nAt R&V Studio, we help local ${context.business_type} businesses in ${context.location} modernize their web presence with instant load times, seamless mobile booking, and hands-off ongoing maintenance so you never have to worry about plugin crashes or downtime.\n\nWe'd love to share a free performance readout and modernization plan with you this week.\n\nBest regards,\nRickSnap & VictorBravo9er\nR&V Studio (rvstudio.site)`,
      };
    }
  }

  const prompt = `You are an elite, highly persuasive yet warm, concise agency copywriter for R&V Studio (founders: RickSnap & VictorBravo9er).
You craft personalized cold outreach emails to local business owners.

Target Prospect Metadata:
- Company Name: ${context.company_name}
- Owner/Decision Maker: ${context.owner_name || "Business Owner"}
- Business Category: ${context.business_type}
- Location: ${context.location}
- Has Website: ${context.has_website ? "Yes (" + context.current_website_url + ")" : "No"}
- Observed Pain Points / Notes: ${context.notes_and_pain_points || "None noted"}

Strategy Guidelines:
${
  context.has_website
    ? `- PITCH ANGLE: "Modernization & Upkeep". Highlight modernization, blazing fast load times (Next.js/React), mobile conversion, and ongoing monthly maintenance/upkeep so they don't have to worry about tech. Address the specific notes/pain points.`
    : `- PITCH ANGLE: "New Website Creation". Emphasize captured local customer demand in ${context.location}, Google Maps discovery, mobile booking/inquiries, and establish a professional brand footprint.`
}
- Keep tone direct, polite, authentic, and free of typical robotic marketing buzzwords.
- Output strictly in valid JSON format with keys: "subject" (compelling, under 60 chars) and "body" (under 150 words, formatted with paragraphs).
`;

  try {
    const response = await genAI.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text);
      return {
        pitch_angle,
        subject: parsed.subject,
        body: parsed.body,
        model: modelName,
      };
    }
  } catch (err) {
    console.error("Gemini pitch generation failed, falling back to deterministic template:", err);
  }

  // Fallback if parsing or API fails
  return {
    pitch_angle,
    model: "fallback-engine",
    subject: `Modern web strategy for ${context.company_name}`,
    body: `Hi ${context.owner_name || "there"},\n\nWe noticed an opportunity to accelerate ${context.company_name}'s web performance and customer conversion in ${context.location}.\n\nAt R&V Studio, we craft high-impact web apps and ongoing upkeep solutions for local businesses.\n\nWould you be open to a 10-minute review call this week?\n\nBest regards,\nRickSnap & VictorBravo9er\nR&V Studio (rvstudio.site)`,
  };
}
