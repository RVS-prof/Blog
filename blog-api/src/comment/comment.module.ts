import { Module } from '@nestjs/common';
import { CommentController } from './comment.controller';
import { Comment } from './comment.model';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentService } from './comment.service';
import { User } from 'src/users/users.model';
import { PostModel } from 'src/post/post.model';

@Module({
  controllers: [CommentController],
  providers: [CommentService],
  imports: [TypeOrmModule.forFeature([Comment,User, PostModel])],
})
export class CommentModule {}
