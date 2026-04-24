import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User, UserStatus } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private repo: Repository<User>,
  ) {}

  async create(data) {
    const u1 = await this.repo.findOne({ where: { username: data.username } });
    if (u1) throw new BadRequestException('Username exists');

    const u2 = await this.repo.findOne({ where: { email: data.email } });
    if (u2) throw new BadRequestException('Email exists');

    const user = this.repo.create(data);
    return this.repo.save(user);
  }

  async findAll() {
    return this.repo.find();
  }

  async findOne(id: string) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Not found');
    return user;
  }

  async update(id: string, data) {
    const user = await this.findOne(id);

    if (user.status === UserStatus.INACTIVE) {
      throw new BadRequestException('User inactive');
    }

    //  không cho update username
    if ((data as any).username) {
      throw new BadRequestException('Cannot update username');
    }

    // email phải unique
    if (data.email) {
      const exist = await this.repo.findOne({ where: { email: data.email } });
      if (exist && exist.id !== id) {
        throw new BadRequestException('Email exists');
      }
    }

    Object.assign(user, data);
    return this.repo.save(user);
  }

  async remove(id: string) {
    const user = await this.findOne(id);

    // soft delete
    user.status = UserStatus.INACTIVE;
    return this.repo.save(user);
  }
}
