import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'
import { createServerSupabaseClient } from '@/lib/supabase-server'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { startupId, startup } = await req.json()

    const prompt = `You are an expert startup analyst and venture capital advisor. Analyze this startup and return a JSON response only (no markdown, no explanation, just raw JSON):

Startup: ${startup.startup_name}
Industry: ${startup.industry}
Problem: ${startup.problem}
Solution: ${startup.solution}
Funding Needed: $${startup.funding_needed}

Return ONLY this JSON structure:
{
  "elevatorPitch": "A compelling 2-3 sentence elevator pitch",
  "investorSummary": "A 3-4 sentence investor-focused summary covering market opportunity, traction potential, and why now",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "risks": ["risk 1", "risk 2", "risk 3"],
  "investmentScore": 7
}

investmentScore must be a number from 1-10.`

    const message = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      max_tokens: 700,
    })

    const rawText = message.choices[0].message.content || '{}'
    const clean = rawText.replace(/```json|```/g, '').trim()
    const analysis = JSON.parse(clean)

    const supabase = await createServerSupabaseClient()
    const { data, error } = await supabase
      .from('startups')
      .update({
        ai_pitch: analysis.elevatorPitch,
        ai_score: analysis.investmentScore,
        ai_analysis: analysis,
      })
      .eq('id', startupId)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ success: true, startup: data })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 })
  }
}