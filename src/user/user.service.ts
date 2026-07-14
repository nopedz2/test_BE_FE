import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepo: UsersRepository) {}

  async create(data: CreateUserDto) {
    const u1 = await this.usersRepo.findByUsername(data.username);

    if (u1) {
      throw new BadRequestException('Username exists');
    }

    const u2 = await this.usersRepo.findByEmail(data.email);

    if (u2) {
      throw new BadRequestException('Email exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    await this.usersRepo.createUser({
      ...data,
      password: hashedPassword,
    });

    return { message: 'User created' };
  }

  async findAll(limit = 1000, offset = 0) {
    return this.usersRepo.findAll(limit, offset);
  }

  async findOne(id: string) {
    const user = await this.usersRepo.findById(id);

    if (!user) {
      throw new NotFoundException('Not found');
    }

    if (user.status === 'INACTIVE') {
      throw new BadRequestException('User inactive');
    }

    return user;
  }

  async update(id: string, data: Partial<CreateUserDto>) {
    const user = await this.findOne(id);

    if (user.status === 'INACTIVE') {
      throw new BadRequestException('User inactive');
    }

    if (data.username) {
      throw new BadRequestException('Cannot update username');
    }

    if (data.email) {
      throw new BadRequestException('Cannot update email');
    }

    await this.usersRepo.updateUser(id, data);

    return { message: 'Updated' };
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.usersRepo.softDelete(id);

    return { message: 'Deleted (soft)' };
  }
}
