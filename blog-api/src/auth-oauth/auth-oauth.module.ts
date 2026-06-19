import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthOAuthController } from './auth-oauth.controller';
import { AuthOAuthService } from './auth-oauth.service';
import { VkStrategy } from './../strategies/vk.strategy';
import { YandexStrategy } from './../strategies/yandex.strategy';
import { UsersModule } from '../users/users.module';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get('PRIVATE_KEY'),
        signOptions: { expiresIn: '24h' },
      }),
      inject: [ConfigService],
    }),
    UsersModule,
  ],
  controllers: [AuthOAuthController],
  providers: [AuthOAuthService, VkStrategy, YandexStrategy],
})
export class AuthOAuthModule {}