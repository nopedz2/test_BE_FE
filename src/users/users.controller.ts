import { Controller, Post, Get, Put, Delete, Body, Param, Query,} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './schema/user.schema/user.schema';


@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}


  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return await this.usersService.create(createUserDto);
  }


  @Get('email')
  async findByEmail(@Query('email') email: string): Promise<User> {
    return await this.usersService.findByEmail(email);
  }

  @Get('username')
  async findByUsername(@Query('username') username: string): Promise<User> {
    return await this.usersService.findByUsername(username);
  }

  @Get()
  findAll(@Query('query') query: string,
          @Query('current') current: string,
          @Query('pageSize') pageSize: string
) {
    return this.usersService.findAll(query, +current, +pageSize );
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return await this.usersService.findById(id);
  }


  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<User> {
    return await this.usersService.update(id, updateUserDto);
  }


  @Delete(':id')
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    return await this.usersService.delete(id);
  }

}
