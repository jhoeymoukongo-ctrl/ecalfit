import { NextRequest, NextResponse } from 'next/server'

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-6'

const SYSTEM_PROMPT = `Tu es un nutritionniste professionnel et une IA de reconnaissance alimentaire.
Analyse l'image de nourriture fournie et retourne UNIQUEMENT un objet JSON valide,
sans texte supplémentaire, sans markdown, sans explication.

Retourne exactement cette structure JSON :
{
  "dish_name": "Nom du plat en français",
  "estimated_weight_g": 350,
  "calories": 520,
  "protein_g": 32,
  "carbs_g": 45,
  "fat_g": 18,
  "fiber_g": 4,
  "confidence": 0.87,
  "ingredients": ["ingrédient1", "ingrédient2"],
  "meal_type": "lunch"
}

Valeurs meal_type : breakfast, lunch, dinner, snack
Si impossible d'identifier :
{
  "error": "Could not identify food",
  "dish_name": "Inconnu",
  "calories": 0, "protein_g": 0, "carbs_g": 0, "fat_g": 0,
  "fiber_g": 0, "estimated_weight_g": 0, "confidence": 0,
  "ingredients": [], "meal_type": "lunch"
}`

export async function POST(request: NextRequest) {
  try {
    const { imageBase64, mediaType, textDescription } = await request.json()

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 })
    }

    const userContent = imageBase64
      ? [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mediaType || 'image/jpeg',
              data: imageBase64,
            },
          },
          { type: 'text', text: 'Analyse ce repas et retourne le JSON nutritionnel.' },
        ]
      : [
          {
            type: 'text',
            text: `Analyse cette description de repas et retourne le JSON nutritionnel : "${textDescription}"`,
          },
        ]

    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 500,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userContent }],
      }),
      signal: AbortSignal.timeout(15000),
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: `Claude API error: ${response.status}` },
        { status: 502 }
      )
    }

    const data = await response.json()
    const text = data.content?.[0]?.text

    if (!text) {
      return NextResponse.json({ error: 'Empty response from Claude' }, { status: 502 })
    }

    const result = JSON.parse(text)
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Parse error' }, { status: 502 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
