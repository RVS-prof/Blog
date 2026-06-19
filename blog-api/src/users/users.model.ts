import { PostModel } from 'src/post/post.model';
import { Comment } from 'src/comment/comment.model';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity()
export class User {
  @Column({ nullable: true })
  provider: string;

  @Column({ nullable: true })
  providerId: string;

  @Column({ nullable: true })
  picture: string;

  @ApiProperty({ example: '1', description: 'Уникальный идентификатор' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'test@mail.ru', description: 'Почтовый адрес' })
  @Column({ unique: true })
  email: string;

  @ApiProperty({ example: '666999', description: 'Пароль' })
  @Column()
  password: string;

  @ApiProperty({ example: 'El', description: 'Имя' })
  @Column()
  firstName: string;

  @ApiProperty({ example: 'Primo', description: 'Фамилия' })
  @Column()
  lastName: string;

  @Column({ nullable: true })
  resetToken: string;

  @Column({ nullable: true, type: 'timestamp' })
  resetTokenExpires: Date;

  @Column({ nullable: true })
  refreshToken: string;

  @Column({ nullable: true, type: 'timestamp' })
  refreshTokenExpiresAt: Date;
  
  @ApiProperty({ example: 'false', description: 'В архиве' })
  @Column({ default: false })
  isDeleted: boolean;

  @ApiProperty({ type: () => [PostModel], description: 'Посты пользователя' })
  @OneToMany(() => PostModel, (post) => post.user)
  posts: PostModel[];

  @ApiProperty({ type: () => [Comment], description: 'Комментарии пользователя' })
  @OneToMany(() => Comment, (comment) => comment.user)
  comments: Comment[];
}