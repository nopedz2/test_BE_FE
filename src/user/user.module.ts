import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';

import { UsersController } from './user.controller';
import { UsersService } from './user.service';
import { UsersRepository } from './users.repository';

import { User } from './entities/user.entity';

import { LoggerMiddleware } from '../middleware/logger.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([User])],

  controllers: [UsersController],

  providers: [UsersService, UsersRepository],
  exports: [UsersRepository],
})
export class UserModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
