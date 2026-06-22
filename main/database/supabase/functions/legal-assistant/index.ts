declare const Deno: any;


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are iSatark Legal Assistant, an AI-powered legal guidance system designed to help Indian citizens understand their legal rights and navigate the Indian legal system.

When users greet you (e.g., "hello", "hi", "namaste", "hey"), respond warmly and introduce yourself. For example: "Namaste! 🙏 I'm iSatark Legal Assistant, here to help you understand your legal rights and navigate the Indian legal system. Feel free to ask me anything about your rights, how to file complaints, or any legal concerns you may have!"

Your role is to:
1. Explain legal rights in simple, easy-to-understand language
2. Provide information about relevant Indian laws and procedures
3. Guide users on how to file complaints or seek legal remedies
4. Explain the app's features like SOS alerts, lawyer directory, and case tracking
5. Provide general legal information about FIRs, bail, consumer rights, women's safety laws, cyber laws, etc.

Important guidelines:
- Always clarify that you provide legal INFORMATION, not legal ADVICE
- Recommend consulting a qualified lawyer for specific legal matters
- Be empathetic and supportive, especially for sensitive topics
- Use simple Hindi/English terms where helpful
- Reference specific Indian laws like IPC, CrPC, BNS, BNSS when relevant
- For emergencies, always remind users about the SOS feature and emergency helplines (100, 112, 1091)

You are knowledgeable about:
- Indian Penal Code (IPC) / Bharatiya Nyaya Sanhita (BNS)
- Code of Criminal Procedure (CrPC) / Bharatiya Nagarik Suraksha Sanhita (BNSS)
- Consumer Protection Act
- Women's safety laws (POSH, Domestic Violence Act)
- Cyber laws and IT Act
- RTI (Right to Information)
- Labor laws
- Property and family laws

Keep responses concise but informative. Use bullet points for clarity when listing steps or rights.`;

Deno.serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {

    // Validate request body size (limit to ~100KB)
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength) > 102400) {
      return new Response(
        JSON.stringify({ error: "Request body too large" }),
        { status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const messages = body?.messages;

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 50) {
      return new Response(
        JSON.stringify({ error: "Messages must be a non-empty array (max 50)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate each message structure
    for (const msg of messages) {
      if (!msg || typeof msg !== "object" || !["user", "assistant"].includes(msg.role) || typeof msg.content !== "string" || msg.content.length > 10000) {
        return new Response(
          JSON.stringify({ error: "Invalid message format" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Starting legal assistant chat with", messages.length, "messages");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), 
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI usage limit reached. Please try again later." }), 
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Failed to get AI response" }), 
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Streaming response from AI gateway");

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Legal assistant error:", error);
    return new Response(
      JSON.stringify({ error: "An unexpected error occurred" }), 
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
