import type { ToolFn } from '../../types'
import { openai } from '../ai'
import { z } from 'zod'

export const generateImageToolDefinition = {
  name: 'generate_image',
  parameters: z.object({
    prompt: z
      .string()
      .describe(
        'The prompt to use to generate the image with a diffusion model image generator like Dall-E'
      ),
    reasoning: z.string().describe('The reasoning for the tool call'),
  }),
  description: 'Generates an image and returns the url of the image.',
}

type Args = z.infer<typeof generateImageToolDefinition.parameters>

export const generateImage: ToolFn<Args, string> = async ({
  toolArgs,
  userMessage,
}) => {
  const response = await openai.images.generate({
    model: 'dall-e-3',
    prompt: toolArgs.prompt,
    n: 1,
    size: '1024x1024',
  })

  // Check if response.data exists before accessing it
  if (!response.data || response.data.length === 0) {
    throw new Error('Failed to generate image: No image data returned')
  }

  const imageUrl = response.data[0].url
  if (!imageUrl) {
    throw new Error('Failed to generate image: No URL returned')
  }

  return imageUrl
}
