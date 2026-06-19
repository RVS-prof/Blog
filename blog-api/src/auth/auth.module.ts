import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { MailModule } from '../mail/mail.module';
import { JwtStrategy } from './jwt.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/users.model';

@Module({
  imports: [
    UsersModule,
    MailModule,
    PassportModule,
    TypeOrmModule.forFeature([User]),
    ConfigModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    {
      provide: 'ACCESS_JWT_SERVICE',
      useFactory: (config: ConfigService) => {
        return new JwtService({
          secret: config.get('JWT_ACCESS_SECRET'),
          signOptions: { expiresIn: config.get('JWT_ACCESS_EXPIRES_IN') },
        });
      },
      inject: [ConfigService],
    },
    {
      provide: 'REFRESH_JWT_SERVICE',
      useFactory: (config: ConfigService) => {
        return new JwtService({
          secret: config.get('JWT_REFRESH_SECRET'),
          signOptions: { expiresIn: config.get('JWT_REFRESH_EXPIRES_IN') },
        });
      },
      inject: [ConfigService],
    },
  ],
})
export class AuthModule {}