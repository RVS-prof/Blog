import { User } from 'src/users/users.model';
import { Comment } from 'src/comment/comment.model';
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class PostModel {
  @ApiProperty({ example: '1', description: 'Уникальный идентификатор поста' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Мой первый пост', description: 'Название поста' })
  @Column()
  name: string;

  @ApiProperty({ example: 'Содержание поста...', description: 'Текст поста' })
  @Column({ type: 'text' })
  content: string;

  @ApiProperty({ example: 'image.jpg', description: 'Имя файла изображения' })
  @Column()
  img: string;
  
  @ApiProperty({ example: 'false', description: 'В архиве' })
  @Column({ default: false })
  isDeleted: boolean;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z', description: 'Дата создания' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
  
  @ApiProperty({ type: () => User, description: 'Автор поста' })
  @ManyToOne(() => User, (user) => user.posts)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ApiProperty({ type: () => [Comment], description: 'Комментарии к посту' })
  @OneToMany(() => Comment, (comment) => comment.post)
  comments: Comment[];
}