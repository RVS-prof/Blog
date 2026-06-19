import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/dto.create-comment';
import { ApiOperation, ApiResponse, ApiTags, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { Comment } from './comment.model';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Комментарии')
@Controller('comment')
export class CommentController {
  constructor(private commentService: CommentService) {}

  @ApiOperation({ summary: 'Создать комментарий' })
  @ApiResponse({ status: 200, type: Comment, description: 'Комментарий успешно создан' })
  @ApiResponse({ status: 400, description: 'Неверные данные' })
  @ApiResponse({ status: 401, description: 'Не авторизован' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@Body() dto: CreateCommentDto) {
    return this.commentService.create(dto);
  }

  @ApiOperation({ summary: 'Получить все комментарии' })
  @ApiResponse({ status: 200, type: [Comment], description: 'Список всех активных комментариев' })
  @Get()
  findAll() {
    return this.commentService.findAll();
  }

  @ApiOperation({ summary: 'Получить архивированные комментарии' })
  @ApiResponse({ status: 200, type: [Comment], description: 'Список архивированных комментариев' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('archive')
  findArchive() {
    return this.commentService.findArchive();
  }

  @ApiOperation({ summary: 'Получить комментарий по ID - публично' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID комментария', example: 1 })
  @ApiResponse({ status: 200, type: Comment, description: 'Комментарий найден' })
  @ApiResponse({ status: 404, description: 'Комментарий не найден' })
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.commentService.findOne(id);
  }

  @ApiOperation({ summary: 'Обновить комментарий' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID комментария', example: 1 })
  @ApiResponse({ status: 200, type: Comment, description: 'Комментарий успешно обновлен' })
  @ApiResponse({ status: 404, description: 'Комментарий не найден' })
  @ApiResponse({ status: 401, description: 'Не авторизован' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Put(':id')
  update(@Param('id') id: number, @Body() updateData: CreateCommentDto) {
    return this.commentService.update(id, updateData);
  }

  @ApiOperation({ summary: 'Удалить комментарий' })
  @ApiParam({ name: 'id', type: 'number', description: 'ID комментария', example: 1 })
  @ApiResponse({ status: 200, description: 'Комментарий успешно удален' })
  @ApiResponse({ status: 404, description: 'Комментарий не найден' })
  @ApiResponse({ status: 401, description: 'Не авторизован' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.commentService.remove(id);
  }
}