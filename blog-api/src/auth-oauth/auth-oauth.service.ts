import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

interface OAuthUserData {
  provider: string;
  providerId: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  picture?: string;
}

@Injectable()
export class AuthOAuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateOAuthUser(data: OAuthUserData) {
    let user = await this.usersService.findByProvider(data.provider, data.providerId);
    
    if (!user && data.email) {
      user = await this.usersService.findByEmail(data.email);
    }
    
    if (!user) {
      user = await this.usersService.createOAuthUser({
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        provider: data.provider,
        providerId: data.providerId,
        picture: data.picture,
      });
    } else if (user && !user.providerId) {
      user = await this.usersService.linkProvider(user.id, data.provider, data.providerId);
    }
    
    const payload = { id: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName },
    };
  }
}