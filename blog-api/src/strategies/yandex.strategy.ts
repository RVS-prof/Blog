import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-yandex';
import { ConfigService } from '@nestjs/config';
import { AuthOAuthService } from './../auth-oauth/auth-oauth.service';

@Injectable()
export class YandexStrategy extends PassportStrategy(Strategy, 'yandex') {
  constructor(
    private configService: ConfigService,
    private authOAuthService: AuthOAuthService,
  ) {
    const clientID = configService.get<string>('YANDEX_CLIENT_ID');
    const clientSecret = configService.get<string>('YANDEX_CLIENT_SECRET');
    const callbackURL = configService.get<string>('YANDEX_CALLBACK_URL');

    if (!clientID || !clientSecret || !callbackURL) {
      throw new Error('Yandex OAuth credentials are not defined in environment variables');
    }

    super({
      clientID,
      clientSecret,
      callbackURL,
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any, done: Function) {
    const { id, emails, displayName, photos } = profile;
    const email = emails?.[0]?.value;
    const user = await this.authOAuthService.validateOAuthUser({
      provider: 'yandex',
      providerId: id,
      email,
      firstName: displayName?.split(' ')[0],
      lastName: displayName?.split(' ')[1] || '',
      picture: photos?.[0]?.value,
    });
    done(null, user);
  }
}