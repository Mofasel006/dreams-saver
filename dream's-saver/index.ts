// supabase/functions/analyze-dream/index.ts
// Deploy: supabase functions deploy analyze-dream
// Secret: supabase secrets set GEMINI_API_KEY=your_key

import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.2";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GEMINI_PROMPT = (dreamContent: string) => `
You are an expert dream analyst combining Jungian psychology, symbolic interpretation, and mindfulness principles.

Analyze the following dream and return a structured JSON object ONLY — no markdown, no explanation outside the JSON.

Dream: """
${dreamContent}
"""

Return this exact JSON structure:
{
  "symbols": [
    { "name": "symbol name", "meaning": "brief psychological interpretation" }
  ],
  "emotional_tone": "A 2-3 sentence summary of the emotional atmosphere and what it might reflect",
  "themes": ["theme1", "theme2", "theme3"],
  "reflection_questions": [
    "Question 1?",
    "Question 2?",
    "Question 3?"
  ],
  "recurring_patterns": "Optional note about potential recurring patterns, or null if not enough context",
  "overall_interpretation": "A 2-3 sentence synthesis of the dream's potential meaning"
}

Keep symbols to 3-6 items. Keep themes to 3-5 items. Keep reflection_questions to 3-4 items.
`;

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Authenticate the request
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Verify JWT and get user
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { dreamId } = await req.json();
    if (!dreamId) {
      return new Response(JSON.stringify({ error: "dreamId is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch the dream
    const { data: dream, error: dreamError } = await supabase
      .from("dreams")
      .select("*")
      .eq("id", dreamId)
      .eq("user_id", user.id)
      .single();

    if (dreamError || !dream) {
      return new Response(JSON.stringify({ error: "Dream not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check insight limit
    const { data: profile } = await supabase
      .from("profiles")
      .select("ai_insights_used, ai_insights_limit, plan_type")
      .eq("id", user.id)
      .single();

    if (
      profile &&
      profile.ai_insights_limit !== null &&
      profile.ai_insights_used >= profile.ai_insights_limit
    ) {
      return new Response(JSON.stringify({ error: "limit_reached" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Call Gemini API
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    let geminiResponse;
    try {
      geminiResponse = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: GEMINI_PROMPT(dream.content) }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
          },
        }),
        signal: controller.signal,
      });
    } catch (e) {
      clearTimeout(timeout);
      if (e.name === "AbortError") {
        return new Response(
          JSON.stringify({ error: "AI service temporarily unavailable. Please try again." }),
          {
            status: 504,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      throw e;
    }
    clearTimeout(timeout);

    if (!geminiResponse.ok) {
      throw new Error(`Gemini API error: ${geminiResponse.status}`);
    }

    const geminiData = await geminiResponse.json();
    const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // Parse JSON from Gemini response
    let insight;
    try {
      // Strip markdown code fences if present
      const cleaned = rawText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      insight = JSON.parse(cleaned);
    } catch {
      // Fallback: wrap raw text
      insight = {
        symbols: [],
        emotional_tone: rawText,
        themes: [],
        reflection_questions: [],
        recurring_patterns: null,
        overall_interpretation: rawText,
        fallback: true,
      };
    }

    // Save insight to dream and increment counter
    await supabase
      .from("dreams")
      .update({ ai_insight: insight, updated_at: new Date().toISOString() })
      .eq("id", dreamId);

    await supabase
      .from("profiles")
      .update({ ai_insights_used: (profile?.ai_insights_used || 0) + 1 })
      .eq("id", user.id);

    return new Response(JSON.stringify({ success: true, insight }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("analyze-dream error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
