import { Controller, Post, Get, Put, Delete, Body, Param, Query,} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './schema/user.schema/user.schema';


@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  // Tạo user mới
  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return await this.usersService.create(createUserDto);
  }

  // Lấy tất cả user
  @Get()
  findAll(@Query('query') query: string,
          @Query('current') current: string,
          @Query('pageSize') pageSize: string
) {
    return this.usersService.findAll(query, +current, +pageSize );
  }

  // Lấy user theo ID
  @Get(':id')
  async findById(@Param('id') id: string) {
    return await this.usersService.findById(id);
  }

  // Tìm user theo email
  @Get('email')
  async findByEmail(@Param('email') email: string): Promise<User> {
    return await this.usersService.findByEmail(email);
  }

  // Tìm user theo username
  @Get('username')
  async findByUsername(@Param('username') username: string): Promise<User> {
    return await this.usersService.findByUsername(username);
  }

  // Cập nhật user
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<User> {
    return await this.usersService.update(id, updateUserDto);
  }

  // Xóa user
  @Delete(':id')
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    return await this.usersService.delete(id);
  }

}
