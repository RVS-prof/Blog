import { Module } from '@nestjs/common';
import { PostController } from './post.controller';
import { PostModel } from './post.model';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostService } from './post.service';
import { User } from 'src/users/users.model';
import { Comment } from 'src/comment/comment.model';
import { FilesModule } from 'src/files/files.module';

@Module({
  controllers: [PostController],
  providers: [PostService],
  imports: [
    TypeOrmModule.forFeature([PostModel,User, Comment]),
    FilesModule
  ],
})
export class PostModule {}
