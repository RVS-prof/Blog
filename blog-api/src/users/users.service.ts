import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './users.model';
import { ArcvhiveUSerDto, CreateUserDto } from './dto/dto.create-user';
import { PostModel } from 'src/post/post.model';
import { Comment } from 'src/comment/comment.model';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    
    @InjectRepository(PostModel)
    private postsRepository: Repository<PostModel>,
    
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
  ) {}

  async create(dto: CreateUserDto) {
    const user = this.usersRepository.create(dto);
    return await this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return await this.usersRepository.find({where: { isDeleted: false}});
  }

  async findArchive(): Promise<User[]> {
    return await this.usersRepository.find({where: { isDeleted: true}});
  }

  async findOne(id: number): Promise<User | null> {
    return await this.usersRepository.findOneBy({ id });
  }

  async getUserByEmail(email: string) {
    const user = await this.usersRepository.findOne({where: { email: email}})
    if (!user) {
      throw new NotFoundException(`Пользователь с email = ${email} не найден`);
    }
    return user
  }

  async archiveIt(id: number, archiveData: ArcvhiveUSerDto) {
    const user = await this.usersRepository.findOne({
      where : { id },
      relations: ['posts', 'comments']
    });
    if (!user) {
      throw new NotFoundException(`Пользователь с id = ${id} не найден`);
    }
    
    if (user.isDeleted) {
      throw new NotFoundException(`Пользователь с id = ${id} уже архивирован`);
    }
    if (user.posts && user.posts.length > 0) {
      user.posts.forEach(post => {
        post.isDeleted = true;
      });
    }
    if (user.comments && user.comments.length > 0) {
      user.comments.forEach(comment => {
        comment.isDeleted = true;
      });
    }
    return await this.usersRepository.update(id, archiveData)
  }
  
  async update(id: number, updateData: CreateUserDto) {
    return await this.usersRepository.update(id, updateData);
  }

  async findByResetToken(token: string): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { resetToken: token },
    });
  }

  async updateResetToken(id: number, token: string, expires: Date): Promise<void> {
    await this.usersRepository.update(id, {
      resetToken: token,
      resetTokenExpires: expires,
    });
  }

  async updatePassword(id: number, password: string): Promise<void> {
    await this.usersRepository.update(id, { password });
  }

  async clearResetToken(id: number): Promise<void> {
    await this.usersRepository.update(id, {
      resetToken: '',
      resetTokenExpires: '',
    });
  }
  async remove(id: number): Promise<void> {
    const user = await this.usersRepository.findOne({
      where : { id },
      relations: ['posts', 'comments']
    });
    if (!user) {
      throw new NotFoundException(`Пользователь с id = ${id} не найден`);
    }

    if (user.posts && user.posts.length > 0) {
      user.posts.forEach(post => {
        this.postsRepository.delete(post.id)
      });
    }
    if (user.comments && user.comments.length > 0) {
      user.comments.forEach(comment => {
        this.commentsRepository.delete(comment.id)
      });
    }

    await this.usersRepository.delete(id);
  }

   async findByProvider(provider: string, providerId: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { provider, providerId }
    });
  }

  // Поиск пользователя по email
  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email }
    });
  }

  // Создание пользователя из данных OAuth
  async createOAuthUser(data: {
    email?: string;
    firstName?: string;
    lastName?: string;
    provider: string;
    providerId: string;
    picture?: string;
  }): Promise<User> {
    // Если email не пришёл от провайдера, генерируем уникальный
    const finalEmail = data.email || `${data.providerId}@${data.provider}.com`;
    
    const user = this.usersRepository.create({
      email: finalEmail,
      firstName: data.firstName || '',
      lastName: data.lastName || '',
      provider: data.provider,
      providerId: data.providerId,
      picture: data.picture || '',
      password: '', // OAuth-пользователи не имеют пароля
      isDeleted: false,
    });
    
    return this.usersRepository.save(user);
  }

  // Привязка существующего пользователя к провайдеру (если сначала регистрировался по email/паролю)
  async linkProvider(userId: number, provider: string, providerId: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with id ${userId} not found`);
    }
    
    user.provider = provider;
    user.providerId = providerId;
    return this.usersRepository.save(user);
  }
}