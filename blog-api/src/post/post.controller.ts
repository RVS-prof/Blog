import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { PostService } from './post.service';
import { ArcvhivePostDto, CreatePostDto } from './dto/dto.create-post';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiResponse, ApiTags, ApiParam, ApiQuery, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { PostModel } from './post.model';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Посты')
@Controller('post')
export class PostController {
  constructor(private postService: PostService) {}

  @ApiOperation({ summary: 'Создать пост' })
  @ApiResponse({ status: 200, type: PostModel, description: 'Пост успешно создан' })
  @ApiResponse({ status: 400, description: 'Неверные данные' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Мой первый пост', description: 'Название поста' },
        content: { type: 'string', example: 'Содержание поста...', description: 'Текст поста' },
        user_id: { type: 'number', example: 1, description: 'ID автора' },
        img: { type: 'string', format: 'binary', description: 'Изображение' },
      },
    },
  })
  @Post()
  @UseGuards(AuthGuard('jwt'))
  @UseInterceptors(FileInterceptor('img'))
  create(@Body() postDto: CreatePostDto, @UploadedFile() img: any) {
    return this.postService.create(postDto, img);
  }

  @ApiOperation({ summary: 'Получить архивированные посты' })
  @ApiResponse({ status: 200, type: [PostModel], description: 'Список архивированных постов' })
  @Get('archive')
  @UseGuards(AuthGuard('jwt'))
  findArchive() {
    return this.postService.findArchive();
  }

  @ApiOperation({ summary: 'Получить пост по ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID поста', example: 1 })
  @ApiResponse({ status: 200, type: PostModel, description: 'Пост найден' })
  @ApiResponse({ status: 404, description: 'Пост не найден' })
  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  findOne(@Param('id') id: number) {
    return this.postService.findOne(id);
  }

  @ApiOperation({ summary: 'Архивировать пост' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID поста', example: 1 })
  @ApiBody({ type: ArcvhivePostDto })
  @ApiResponse({ status: 200, type: PostModel, description: 'Пост успешно архивирован' })
  @ApiResponse({ status: 404, description: 'Пост не найден или уже архивирован' })
  @Patch(':id/archive')
  @UseGuards(AuthGuard('jwt'))
  archiveIt(@Param('id') id: number, @Body() archiveData: ArcvhivePostDto) {
    return this.postService.archiveIt(id, archiveData);
  }

  @ApiOperation({ summary: 'Обновить пост' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID поста', example: 1 })
  @ApiBody({ type: CreatePostDto })
  @ApiResponse({ status: 200, type: PostModel, description: 'Пост успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Пост не найден' })
  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  update(@Param('id') id: number, @Body() updateData: CreatePostDto) {
    return this.postService.update(id, updateData);
  }

  @ApiOperation({ summary: 'Удалить пост' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID поста', example: 1 })
  @ApiResponse({ status: 200, description: 'Пост успешно удален' })
  @ApiResponse({ status: 404, description: 'Пост не найден' })
  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('id') id: number) {
    return this.postService.remove(id);
  }

  // Лента постов
  @ApiOperation({ summary: 'Лента всех постов (с пагинацией)' })
  @ApiQuery({ name: 'page', type: 'number', required: false, example: 1, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', type: 'number', required: false, example: 10, description: 'Постов на странице' })
  @ApiResponse({ status: 200, description: 'Список постов для ленты' })
  @Get('feed/all')
  @UseGuards(AuthGuard('jwt'))
  getAllFeed(@Query('page') page = 1, @Query('limit') limit = 10) {
    return this.postService.getAllFeed(+page, +limit);
  }

  @ApiOperation({ summary: 'Лента друзей (посты всех пользователей, кроме указанного)' })
  @ApiParam({ name: 'userId', type: 'number', description: 'ID текущего пользователя', example: 1 })
  @ApiQuery({ name: 'page', type: 'number', required: false, example: 1, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', type: 'number', required: false, example: 10, description: 'Постов на странице' })
  @ApiResponse({ status: 200, description: 'Список постов от других пользователей' })
  @Get('feed/friends/:userId')
  @UseGuards(AuthGuard('jwt'))
  getFriendsFeed(
    @Param('userId') userId: number,
    @Query('page') page = 1,
    @Query('limit') limit = 10
  ) {
    return this.postService.getFriendsFeed(+userId, +page, +limit);
  }

  @ApiOperation({ summary: 'Популярные посты (по количеству комментариев)' })
  @ApiQuery({ name: 'page', type: 'number', required: false, example: 1, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', type: 'number', required: false, example: 10, description: 'Постов на странице' })
  @ApiResponse({ status: 200, description: 'Список популярных постов' })
  @Get('feed/popular')
  @UseGuards(AuthGuard('jwt'))
  getPopularFeed(@Query('page') page = 1, @Query('limit') limit = 10) {
    return this.postService.getPopularFeed(+page, +limit);
  }
}