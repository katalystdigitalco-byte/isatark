import { createClient } from "@supabase/supabase-js"
declare const Deno: any;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

const TWILIO_GATEWAY_URL = 'https://connector-gateway.lovable.dev/twilio';

const RATE_LIMIT_WINDOW_MINUTES = 10;
const RATE_LIMIT_MAX_REQUESTS = 3;
const IP_RATE_LIMIT_MAX = 10;
const ipRequestCounts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') || 'unknown';
}

function checkIpRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipRequestCounts.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRequestCounts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MINUTES * 60 * 1000 });
    return true;
  }
  entry.count++;
  return entry.count <= IP_RATE_LIMIT_MAX;
}

// Normalize to E.164. Assumes India (+91) when no country code is present and length is 10.
function normalizeToE164(rawPhone: string): string {
  const trimmed = rawPhone.trim().replace(/[\s\-()]/g, '');
  if (trimmed.startsWith('+')) return trimmed;
  // 10-digit local Indian number
  if (/^\d{10}$/.test(trimmed)) return `+91${trimmed}`;
  // Already has country code without +
  if (/^\d{11,15}$/.test(trimmed)) return `+${trimmed}`;
  return trimmed;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const clientIp = getClientIp(req);
    if (!checkIpRateLimit(clientIp)) {
      return new Response(
        JSON.stringify({ error: 'Too many requests. Please try again later.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { phone } = await req.json()

    if (!phone || typeof phone !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Phone number is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const phoneRegex = /^\+?[1-9]\d{9,14}$/;
    const cleanedForValidation = phone.trim().replace(/[\s\-()]/g, '');
    if (!phoneRegex.test(cleanedForValidation)) {
      return new Response(
        JSON.stringify({ error: 'Invalid phone number format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Per-phone rate limiting
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000).toISOString();
    const { data: recentOtps, error: countError } = await supabase
      .from('otp_verifications')
      .select('id')
      .eq('phone', phone)
      .gte('created_at', windowStart)

    if (countError) {
      console.error('Rate limit check error:', countError)
      throw countError
    }

    if (recentOtps && recentOtps.length >= RATE_LIMIT_MAX_REQUESTS) {
      return new Response(
        JSON.stringify({ error: 'Too many OTP requests. Please try again later.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Delete existing unverified OTPs for this phone
    await supabase
      .from('otp_verifications')
      .delete()
      .eq('phone', phone)
      .eq('verified', false)

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString()

    // Store OTP
    const { error } = await supabase
      .from('otp_verifications')
      .insert({ phone, otp_code: otpCode })

    if (error) {
      console.error('OTP storage error:', error)
      throw error
    }

    // Send OTP via Twilio (through Lovable connector gateway)
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY is not configured');

    const TWILIO_API_KEY = Deno.env.get('TWILIO_API_KEY');
    if (!TWILIO_API_KEY) throw new Error('TWILIO_API_KEY is not configured');

    const TWILIO_FROM_NUMBER = Deno.env.get('TWILIO_FROM_NUMBER');
    if (!TWILIO_FROM_NUMBER) throw new Error('TWILIO_FROM_NUMBER is not configured');

    const toNumber = normalizeToE164(phone);
    const messageBody = `Your iSatark verification code is ${otpCode}. It expires in 10 minutes. Do not share this code with anyone.`;

    const twilioResponse = await fetch(`${TWILIO_GATEWAY_URL}/Messages.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'X-Connection-Api-Key': TWILIO_API_KEY,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: toNumber,
        From: TWILIO_FROM_NUMBER,
        Body: messageBody,
      }),
    });

    const twilioData = await twilioResponse.json();
    if (!twilioResponse.ok) {
      console.error('Twilio SMS error:', JSON.stringify(twilioData));
      throw new Error(`Twilio API error [${twilioResponse.status}]: ${JSON.stringify(twilioData)}`);
    }

    console.log('OTP SMS sent successfully via Twilio. SID:', twilioData?.sid);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'OTP sent successfully',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Send OTP error:', error)
    const message = error instanceof Error ? error.message : 'Failed to send OTP';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
