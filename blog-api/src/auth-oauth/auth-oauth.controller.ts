import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthOAuthService } from './auth-oauth.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('OAuth')
@Controller('auth')
export class AuthOAuthController {
  constructor(private authOAuthService: AuthOAuthService) {}

  @Get('vk')
  @ApiOperation({ summary: 'Вход через VK' })
  @ApiResponse({ status: 302, description: 'Редирект на VK' })
  @UseGuards(AuthGuard('vkontakte'))
  async vkAuth() {}

  @Get('vk/callback')
  @ApiOperation({ summary: 'Callback VK' })
  @ApiResponse({ status: 200, description: 'Успешная авторизация' })
  @UseGuards(AuthGuard('vkontakte'))
  async vkAuthRedirect(@Req() req) {
    return this.authOAuthService.validateOAuthUser(req.user);
  }

  @Get('yandex')
  @ApiOperation({ summary: 'Вход через Яндекс' })
  @ApiResponse({ status: 302, description: 'Редирект на Яндекс' })
  @UseGuards(AuthGuard('yandex'))
  async yandexAuth() {}

  @Get('yandex/callback')
  @ApiOperation({ summary: 'Callback Яндекс' })
  @ApiResponse({ status: 200, description: 'Успешная авторизация' })
  @UseGuards(AuthGuard('yandex'))
  async yandexAuthRedirect(@Req() req) {
    return this.authOAuthService.validateOAuthUser(req.user);
  }
}