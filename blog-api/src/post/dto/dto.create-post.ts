import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({ example: 'Мой первый пост', description: 'Название поста' })
  readonly name: string;
  @ApiProperty({ example: 'Содержание поста...', description: 'Текст поста' })
  readonly content: string;
  @ApiProperty({ example: 'image.jpg', description: 'Имя файла изображения' })
  readonly img: string;
  @ApiProperty({ example: 1, description: 'ID автора' })
  readonly user_id: number;
}

export class ArcvhivePostDto {
  @ApiProperty({ example: true, description: 'Статус архивации' })
  readonly isDeleted: boolean;
}