import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersRepository } from '../user/users.repository';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { hashToken } from './token-hash.util';
@Injectable()
export class AuthValidationService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async validateRegistration(registerDto: RegisterDto): Promise<void> {
    const existingEmail = await this.usersRepository.findByEmail(
      registerDto.email,
    );
    //check email
    if (existingEmail) {
      throw new BadRequestException('Email already exists');
    }

    const existingUsername = await this.usersRepository.findByUsername(
      registerDto.username,
    );
    //check username
    if (existingUsername) {
      throw new BadRequestException('Username already taken');
    }
  }

  async validateCredentials(loginDto: LoginDto) {
    const user = await this.usersRepository.findByEmailWithPassword(
      loginDto.email,
    );

    if (!user) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    this.ensureUserIsActive(user);

    const passwordMatches = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    return user;
  }

  async validateRefreshSession(userId: string, refreshToken: string) {
    if (!userId) {
      throw new UnauthorizedException('Refresh token is not valid');
    }

    const user = await this.usersRepository.findByIdWithRefreshToken(userId);

    if (!user) {
      throw new UnauthorizedException('Refresh token is not valid');
    }

    this.ensureUserIsActive(user);

    if (!user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token is not valid');
    }

    const refreshTokenMatches = await bcrypt.compare(
      refreshToken,
      user.refreshTokenHash,
    ); // ba dòng này có tác dụng

    if (!refreshTokenMatches) {
      throw new UnauthorizedException('Refresh token is not valid');
    }

    return user;
  }

  async validateActiveUser(userId: string) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    this.ensureUserIsActive(user);

    return user;
  }

  private ensureUserIsActive(user: { status: string }): void {
    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('User inactive');
    }
  }
  // check user
  async validateAccessSession(
    userId: string,
    email: string,
    accessToken: string,
  ) {
    if (!userId || !email || !accessToken) {
      throw new UnauthorizedException('Access token is not valid');
    }

    const user = await this.usersRepository.findByIdWithAccessToken(
      userId,
      hashToken(accessToken),
    );

    if (!user || user.email !== email) {
      throw new UnauthorizedException('Access token is not valid');
    }

    this.ensureUserIsActive(user);

    return user;
  }
}
