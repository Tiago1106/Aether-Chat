export type Role = 'user' | 'assistant'

export type Model = 'claude-haiku-4-5' | 'claude-sonnet-4-6'

export interface Message {
  id: string
  role: Role
  content: string
  timestamp: Date
  model?: Model
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
}
