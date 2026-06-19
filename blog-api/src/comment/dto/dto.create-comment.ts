import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({ example: 'Отличный пост!', description: 'Текст комментария' })
  readonly content: string;
}