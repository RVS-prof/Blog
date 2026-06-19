import { User } from 'src/users/users.model';
import { PostModel } from 'src/post/post.model';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class Comment {
  @ApiProperty({ example: '1', description: 'Уникальный идентификатор' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Текст комментария', description: 'Содержание комментария' })
  @Column()
  content: string;
  
  @ApiProperty({ example: 'false', description: 'В архиве' })
  @Column({ default: false })
  isDeleted: boolean;

  @ApiProperty({ type: () => User, description: 'Автор комментария' })
  @ManyToOne(() => User, (user) => user.comments)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ApiProperty({ type: () => PostModel, description: 'Пост, к которому оставлен комментарий' })
  @ManyToOne(() => PostModel, (post) => post.comments)
  @JoinColumn({ name: 'post_id' })
  post: PostModel;
}