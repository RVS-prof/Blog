import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-vkontakte';
import { ConfigService } from '@nestjs/config';
import { AuthOAuthService } from './../auth-oauth/auth-oauth.service';

@Injectable()
export class VkStrategy extends PassportStrategy(Strategy, 'vkontakte') {
  constructor(
    private configService: ConfigService,
    private authOAuthService: AuthOAuthService,
  ) {
    super({
      clientID: configService.get('VK_CLIENT_ID'),
      clientSecret: configService.get('VK_CLIENT_SECRET'),
      callbackURL: configService.get('VK_CALLBACK_URL'),
      scope: ['email', 'photos', 'profile'],
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any, done: Function) {
    const { id, emails, displayName, photos } = profile;
    const email = emails?.[0]?.value;
    const user = await this.authOAuthService.validateOAuthUser({
      provider: 'vkontakte',
      providerId: id,
      email,
      firstName: displayName?.split(' ')[0],
      lastName: displayName?.split(' ')[1] || '',
      picture: photos?.[0]?.value,
    });
    done(null, user);
  }
}