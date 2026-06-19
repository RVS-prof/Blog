import { Body, Controller, Get, Patch, Post, Put, UsePipes, UseGuards, Param } from '@nestjs/common';
import { ArcvhiveUSerDto, CreateUserDto } from './dto/dto.create-user';
import { UsersService } from './users.service';
import { ValidationPipe } from 'src/pipes/pipes.validation';
import { ApiOperation, ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { User } from './users.model';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Пользователи')
@Controller('users')
export class UsersController {
  constructor(private userService: UsersService) {}

  @ApiOperation({ summary: 'Создание пользователя (публичный)' })
  @ApiResponse({ status: 200, type: User })
  @UsePipes(ValidationPipe)
  @Post()
  create(@Body() userDto: CreateUserDto) {
    return this.userService.create(userDto);
  }

  @ApiOperation({ summary: 'Получить всех пользователей' })
  @ApiResponse({ status: 200, type: [User] })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('/all')
  findAll() {
    return this.userService.findAll();
  }

  @ApiOperation({ summary: 'Получить пользователей из архива' })
  @ApiResponse({ status: 200, type: [User] })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('/archive')
  findArchive() {
    return this.userService.findArchive();
  }

  @ApiOperation({ summary: 'Получить пользователя по id' })
  @ApiResponse({ status: 200, type: User })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('/:id')
  findOne(@Param('id') id: number) {
    return this.userService.findOne(id);
  }

  @ApiOperation({ summary: 'Архивировать пользователя' })
  @ApiResponse({ status: 200, type: User })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Patch('/:id/archive')
  archiveIt(@Param('id') id: number, @Body() archiveData: ArcvhiveUSerDto) {
    return this.userService.archiveIt(id, archiveData);
  }

  @ApiOperation({ summary: 'Обновить пользователя' })
  @ApiResponse({ status: 200, type: User })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Put('/:id')
  update(@Param('id') id: number, @Body() updateData: CreateUserDto) {
    return this.userService.update(id, updateData);
  }
}