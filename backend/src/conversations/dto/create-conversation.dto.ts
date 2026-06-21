import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateConversationDto {
  @ApiProperty({ description: 'Título da conversa' })
  @IsString()
  title: string;
}
