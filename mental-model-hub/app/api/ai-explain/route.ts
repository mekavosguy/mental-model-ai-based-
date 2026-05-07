import { NextRequest } from 'next/server'
import OpenAI from 'openai'

const client = new OpenAI({
  baseURL: 'https://integrate.api.nvidia.com/v1',
  apiKey: process.env.NVIDIA_API_KEY ?? '',
})

export async function POST(req: NextRequest) {
  const { situation, modelNames } = await req.json()

  if (!situation?.trim()) {
    return new Response(JSON.stringify({ error: 'No situation provided' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const systemPrompt = `You are a mental models expert and clear thinker. 
When given a situation, you identify the 2-3 most relevant mental models and explain exactly how they apply.

Available mental models:
${modelNames}

Format your response in clean HTML using only these tags: <strong>, <br>, <p>.
For each model you use:
- Bold the model name with <strong>Model Name</strong>
- Write 2-4 sentences explaining how it directly applies to the situation
- Separate models with <br><br>

Be specific, practical, and insightful. Avoid generic advice. No markdown, no bullet points — only HTML tags.`

  const userMessage = `Analyze this situation using the most relevant mental models:\n\n"${situation}"`

  // Return a streaming response
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const completion = await client.chat.completions.create({
          model: 'openai/gpt-oss-120b',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage },
          ],
          temperature: 0.8,
          top_p: 1,
          max_tokens: 1024,
          stream: true,
        })

        for await (const chunk of completion) {
          if (!chunk.choices?.length) continue

          // Handle reasoning content (chain-of-thought) — skip it in the output
          const delta = chunk.choices[0].delta as {
            content?: string | null
            reasoning_content?: string | null
          }

          if (delta.content) {
            controller.enqueue(new TextEncoder().encode(delta.content))
          }
        }
        controller.close()
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error'
        controller.enqueue(new TextEncoder().encode(`<span style="color:#ef4444">Error: ${message}</span>`))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
      'Cache-Control': 'no-cache',
    },
  })
}
