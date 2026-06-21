import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { ConversationDetailDto, ConversationResponseDto } from './dto/conversation.dto';

@Injectable()
export class ConversationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, title: string): Promise<ConversationResponseDto> {
    return this.prisma.conversation.create({
      data: { title, userId },
      select: { id: true, title: true, createdAt: true },
    });
  }

  async findAll(userId: string): Promise<ConversationResponseDto[]> {
    return this.prisma.conversation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, createdAt: true },
    });
  }

  async findOne(userId: string, id: string): Promise<ConversationDetailDto> {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          select: { id: true, role: true, content: true, model: true, createdAt: true },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversa ${id} não encontrada`);
    }
    if (conversation.userId !== userId) {
      throw new ForbiddenException('Você não tem acesso a esta conversa');
    }

    return {
      id: conversation.id,
      title: conversation.title,
      createdAt: conversation.createdAt,
      messages: conversation.messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        model: m.model ?? undefined,
        createdAt: m.createdAt,
      })),
    };
  }

  async delete(userId: string, id: string): Promise<void> {
    await this.assertOwner(userId, id);
    await this.prisma.conversation.delete({ where: { id } });
  }

  async assertOwner(userId: string, conversationId: string): Promise<void> {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { userId: true },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversa ${conversationId} não encontrada`);
    }
    if (conversation.userId !== userId) {
      throw new ForbiddenException('Você não tem acesso a esta conversa');
    }
  }
}
