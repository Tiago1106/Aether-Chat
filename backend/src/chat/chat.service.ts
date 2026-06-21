import { Injectable } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import type { SendMessageDto } from './dto/send-message.dto';

const SYSTEM_PROMPT =
  'Você é Aether, um assistente de IA sofisticado e direto.\nResponda em português do Brasil a menos que o usuário escreva em outro idioma.';

@Injectable()
export class ChatService {
  private readonly anthropic: Anthropic;

  constructor(private readonly prisma: PrismaService) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY não definida no .env');
    }
    this.anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }

  async stream(dto: SendMessageDto, res: Response): Promise<void> {
    try {
      // Salvar mensagem do usuário (último item do array)
      const userMsg = dto.messages[dto.messages.length - 1];
      await this.prisma.message.create({
        data: {
          role: userMsg.role,
          content: userMsg.content,
          conversationId: dto.conversationId,
        },
      });

      let aiContent = '';

      const stream = this.anthropic.messages.stream({
        model: dto.model,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: dto.messages,
      });

      stream.on('text', (text) => {
        aiContent += text;
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      });

      await stream.finalMessage();

      // Salvar resposta da IA
      await this.prisma.message.create({
        data: {
          role: 'assistant',
          content: aiContent,
          model: dto.model,
          conversationId: dto.conversationId,
        },
      });

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error) {
      console.error('[ChatService] Erro no stream:', error);
      res.write(`data: ${JSON.stringify({ error: 'Erro ao processar mensagem' })}\n\n`);
      res.end();
    }
  }
}
