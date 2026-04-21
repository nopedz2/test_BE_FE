import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User, UserSchema } from './schema/user.schema/user.schema';
import { UsersRepository } from './user.repository';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema }
    ])
  ],
  controllers: [UsersController],
  providers: [UsersService,
    UsersRepository, 
    {provide: 'IUsersRepository', useExisting: UsersRepository}

   ],
   exports: [UsersService, UsersRepository, 'IUsersRepository']
})
export class UsersModule {}
