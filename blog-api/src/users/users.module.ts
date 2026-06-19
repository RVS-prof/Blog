import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './users.model';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostModel } from 'src/post/post.model';
import { Comment } from 'src/comment/comment.model';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  imports: [TypeOrmModule.forFeature([User, PostModel, Comment])],
  exports: [UsersService, TypeOrmModule]
})
export class UsersModule {}
