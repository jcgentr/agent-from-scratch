import { z } from 'zod'
import type { ToolFn } from '../../types'

export const redditToolDefinition = {
  name: 'reddit',
  parameters: z.object({
    reasoning: z.string().describe('The reasoning for the tool call'),
  }),
  description:
    'Use this tool to get the latest posts from r/popular Reddit. It will return a JSON object with the title, link, subreddit, author, and upvotes of each post.',
}

type Args = z.infer<typeof redditToolDefinition.parameters>

export const reddit: ToolFn<Args, string> = async ({
  toolArgs,
  userMessage,
}) => {
  const response = await fetch('https://www.reddit.com/r/popular/.json').then(
    (res) => res.json()
  )

  // Type assertion for the response
  const typedResponse = response as { data?: { children?: any[] } }
  const data = typedResponse.data || {}
  const children = data.children || []

  const relevantInfo = children.map((child: any) => ({
    title: child.data?.title,
    link: child.data.url,
    subreddit: child.data.subreddit_name_prefixed,
    author: child.data.author,
    upvotes: child.data.ups,
  }))

  return JSON.stringify(relevantInfo, null, 2)
}
