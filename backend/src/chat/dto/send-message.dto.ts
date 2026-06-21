import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsString, ValidateNested } from 'class-validator';

class MessageItemDto {
  @ApiProperty({ enum: ['user', 'assistant'], description: 'Papel da mensagem' })
  @IsEnum(['user', 'assistant'])
  role: 'user' | 'assistant';

  @ApiProperty({ description: 'Conteúdo da mensagem' })
  @IsString()
  content: string;
}

export class SendMessageDto {
  @ApiProperty({ description: 'ID da conversa no banco' })
  @IsString()
  conversationId: string;

  @ApiProperty({ type: [MessageItemDto], description: 'Lista de mensagens da conversa' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MessageItemDto)
  messages: MessageItemDto[];

  @ApiProperty({
    enum: ['claude-haiku-4-5', 'claude-sonnet-4-6'],
    description: 'Modelo da Anthropic a ser usado',
  })
  @IsEnum(['claude-haiku-4-5', 'claude-sonnet-4-6'])
  model: 'claude-haiku-4-5' | 'claude-sonnet-4-6';
}
