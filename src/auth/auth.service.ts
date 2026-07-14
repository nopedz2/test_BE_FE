import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UsersRepository } from '../user/users.repository';
import { JwtService } from '@nestjs/jwt';
import { AuthValidationService } from './auth-validation.service';
import { hashToken } from './token-hash.util';
import { ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';
@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
    private readonly authValidation: AuthValidationService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto) {
    await this.authValidation.validateRegistration(registerDto);

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    await this.usersRepository.createUser({
      username: registerDto.username,
      email: registerDto.email,
      password: hashedPassword,
    });

    return {
      message: 'Register successful',
    };
  }
  async login(loginDto: LoginDto) {
    const user = await this.authValidation.validateCredentials(loginDto);

    const payload = {
      id: user.id,
      email: user.email,
    };

    const accessTokenExpiresIn = this.configService.getOrThrow<StringValue>(
      'JWT_ACCESS_EXPIRES_IN',
    );

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: accessTokenExpiresIn,
    });

    const refreshTokenExpiresIn = this.configService.getOrThrow<StringValue>(
      'JWT_REFRESH_EXPIRES_IN',
    );

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: refreshTokenExpiresIn,
    });

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    const accessTokenHash = hashToken(accessToken);

    await this.usersRepository.saveAuthTokens(
      user.id,
      accessTokenHash,
      refreshTokenHash,
    );

    return {
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        status: user.status,
      },
    };
  }
  async refreshToken(refreshToken: string) {
    let payload: { id: string; email: string };

    try {
      payload = this.jwtService.verify(refreshToken);
    } catch {
      throw new UnauthorizedException(
        'Refresh token is not valid or has expired',
      );
    }

    const user = await this.authValidation.validateRefreshSession(
      payload.id,
      refreshToken,
    );
    const accessTokenExpiresIn = this.configService.getOrThrow<StringValue>(
      'JWT_ACCESS_EXPIRES_IN',
    );
    const accessToken = this.jwtService.sign(
      {
        id: user.id,
        email: user.email,
      },
      {
        expiresIn: accessTokenExpiresIn,
      },
    );
    await this.usersRepository.updateAccessToken(
      user.id,
      hashToken(accessToken),
    );
    return {
      message: 'Refresh token successful',
      accessToken,
      expiresIn: accessTokenExpiresIn,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        status: user.status,
      },
    };
  }
  async logout(userId: string) {
    await this.usersRepository.clearAuthTokens(userId);

    return {
      message: 'Logout successful',
    };
  }
  async getMe(userId: string) {
    const user = await this.authValidation.validateActiveUser(userId);

    return { user };
  }
}
