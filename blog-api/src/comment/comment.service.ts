import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Comment } from './comment.model';
import { Repository } from 'typeorm';
import { CreateCommentDto } from './dto/dto.create-comment';

@Injectable()
export class CommentService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
  ) {}

  create(dto: CreateCommentDto) {
    return this.commentsRepository.create(dto)
  }

  async findAll(): Promise<Comment[]> {
    return await this.commentsRepository.find({where: { isDeleted: false}});
  }

  async findArchive(): Promise<Comment[]> {
    return await this.commentsRepository.find({where: { isDeleted: true}});
  }

  async findOne(id: number): Promise<Comment | null> {
    return await this.commentsRepository.findOneBy({ id });
  }
  async update(id: number, updateData: CreateCommentDto) {
    await this.commentsRepository.update(id, updateData);
    return await this.commentsRepository.findOneBy({ id });
  }
  
  async remove(id: number): Promise<void> {
    await this.commentsRepository.delete(id);
  }
}
