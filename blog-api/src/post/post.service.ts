import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PostModel } from './post.model';
import { Not, Repository } from 'typeorm';
import { ArcvhivePostDto, CreatePostDto } from './dto/dto.create-post';
import { FilesService } from 'src/files/files.service';
import { Comment } from 'src/comment/comment.model';

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(PostModel)
    private postsRepository: Repository<PostModel>,
    private fileService: FilesService,

    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
  ) {}

  async create(dto: CreatePostDto, img: any) {
    const fileKey = await this.fileService.createFile(img);
    const post = this.postsRepository.create({ ...dto, img: fileKey });
    return await this.postsRepository.save(post);
  }

  private async getFeed(
    userId: number | null,
    page: number,
    limit: number,
    orderBy: 'date' | 'popular' = 'date'
  ) {
    const query = this.postsRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.user', 'user')
      .leftJoinAndSelect('post.comments', 'comments')
      .where('post.isDeleted = false')
      .andWhere(userId ? 'user.id != :userId' : '1=1', { userId });

    if (orderBy === 'popular') {
      query.orderBy('COUNT(comments.id)', 'DESC').groupBy('post.id, user.id');
    } else {
      query.orderBy('post.createdAt', 'DESC');
    }

    const [posts, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: posts.map(p => ({
        id: p.id,
        name: p.name,
        content: p.content,
        img: p.img,
        author: { id: p.user?.id, firstName: p.user?.firstName, lastName: p.user?.lastName },
        commentsCount: p.comments?.length || 0,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getAllFeed(page: number, limit: number) {
    return this.getFeed(null, page, limit, 'date');
  }

  async getFriendsFeed(userId: number, page: number, limit: number) {
    return this.getFeed(userId, page, limit, 'date');
  }

  async getPopularFeed(page: number, limit: number) {
    return this.getFeed(null, page, limit, 'popular');
  }

  async findArchive(): Promise<PostModel[]> {
    return await this.postsRepository.find({where: { isDeleted: true}});
  }

  async findOne(id: number): Promise<PostModel | null> {
    return await this.postsRepository.findOneBy({ id });
  }

  async archiveIt(id: number, archiveData: ArcvhivePostDto) {
    const post = await this.postsRepository.findOne({
      where : { id },
      relations: ['comments']
    });
    if (!post) throw new NotFoundException(`Пост с id = ${id} не найден`);
    if (post.isDeleted) throw new NotFoundException(`Пост с id = ${id} уже архивирован`);

    if (post.comments && post.comments.length > 0) {
      post.comments.forEach(comment => {
        comment.isDeleted = true;
      });
    }
    return await this.postsRepository.update(id, archiveData);
  }

  async update(id: number, updateData: CreatePostDto) {
    return await this.postsRepository.update(id, updateData);
  }

  async remove(id: number): Promise<void> {
    const post = await this.postsRepository.findOne({
      where : { id },
      relations: ['comments']
    });
    if (!post) {
      throw new NotFoundException(`Пост с id = ${id} не найден`);
    }
  
    if (post.comments && post.comments.length > 0) {
      post.comments.forEach(comment => {
        this.commentsRepository.delete(comment.id)
      });
    }

    await this.postsRepository.delete(id);
  }
}
