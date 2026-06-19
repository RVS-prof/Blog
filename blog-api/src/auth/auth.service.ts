import { Injectable, HttpException, HttpStatus, UnauthorizedException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from 'src/users/dto/dto.create-user';
import { UsersService } from 'src/users/users.service';
import * as bcrypt from 'bcryptjs';
import { MailService } from 'src/mail/mail.service';
import { ResetPasswordDto, ForgotPasswordDto} from './dto/dto.auth';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../users/users.model';

@Injectable()
export class AuthService {
  constructor(
    private userService: UsersService,
    @Inject('ACCESS_JWT_SERVICE') private accessJwtService: JwtService,
    @Inject('REFRESH_JWT_SERVICE') private refreshJwtService: JwtService,
    private mailService: MailService,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async login(dto: CreateUserDto, fingerprint?: string) {
    const user = await this.validateUser(dto);
    return this.generateTokens(user, fingerprint);
  }

  async registration(dto: CreateUserDto, fingerprint?: string) {
    const candidate = await this.userService.getUserByEmail(dto.email);
    if (candidate) throw new HttpException('Email exists', HttpStatus.BAD_REQUEST);
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.userService.create({ ...dto, password: hash });
    return this.generateTokens(user, fingerprint);
  }

  private async generateTokens(user: User, fingerprint?: string) {
    const accessPayload = { sub: user.id, email: user.email };
    const refreshPayload = { sub: user.id, fingerprint };
    const accessToken = this.accessJwtService.sign(accessPayload);
    const refreshToken = this.refreshJwtService.sign(refreshPayload);
    const expiresIn = Number(process.env.JWT_REFRESH_EXPIRES_IN) || 2592000;
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn);

    user.refreshToken = refreshToken;
    user.refreshTokenExpiresAt = expiresAt;
    await this.userRepo.save(user);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName }
    };
  }

  async refreshTokens(refreshTokenStr: string) {
    let payload;
    try {
      payload = this.refreshJwtService.verify(refreshTokenStr);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userRepo.findOne({
      where: { refreshToken: refreshTokenStr }
    });
    if (!user || user.refreshTokenExpiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired or invalid');
    }

  user.refreshToken = '';
  user.refreshTokenExpiresAt = new Date(0);
    await this.userRepo.save(user);
    return this.generateTokens(user, payload.fingerprint);
  }

  async logout(refreshTokenStr: string) {
    const user = await this.userRepo.findOne({ where: { refreshToken: refreshTokenStr } });
    if (user) {
      user.refreshToken = '';
      user.refreshTokenExpiresAt = new Date(0);
      await this.userRepo.save(user);
    }
    return { message: 'Logged out' };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userService.getUserByEmail(dto.email);
    
    if (!user) {
      return {
        message: 'Если пользователь существует, ссылка для сброса пароля будет отправлена на email',
      };
    }

    const resetToken = uuidv4();
    const resetTokenExpires = new Date();
    resetTokenExpires.setHours(resetTokenExpires.getHours() + 1);

    await this.userService.updateResetToken(user.id, resetToken, resetTokenExpires);
    await this.mailService.sendPasswordResetEmail(user.email, resetToken);

    return {
      message: 'Ссылка для сброса пароля отправлена на ваш email',
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.userService.findByResetToken(dto.token);
    
    if (!user) {
      throw new UnauthorizedException('Недействительный или просроченный токен');
    }

    if (user.resetTokenExpires < new Date()) {
      throw new UnauthorizedException('Токен истек');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    await this.userService.updatePassword(user.id, hashedPassword);
    await this.userService.clearResetToken(user.id);

    return {
      message: 'Пароль успешно изменен',
    };
  }

  // async generateToken(user: any) {
  //   const payload = { email: user.email, id: user.id, name: user.name };
  //   return {
  //     token: this.jwtService.sign(payload),
  //     user: {
  //       id: user.id,
  //       email: user.email,
  //       name: user.name,
  //     },
  //   };
  // }

  private async validateUser(dto: CreateUserDto) {
    const user = await this.userService.getUserByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException({ message: 'Неверный email или пароль' });
    }
    
    const passwordEquals = await bcrypt.compare(dto.password, user.password);
    if (passwordEquals) {
      return user;
    }
    
    throw new UnauthorizedException({ message: 'Неверный email или пароль' });
  }
}