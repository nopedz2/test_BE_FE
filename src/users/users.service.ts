import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schema/user.schema/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { v4 as uuidv4 } from 'uuid';
import { UsersRepository } from './user.repository';
import aqp from 'api-query-params';

@Injectable()
export class UsersService {
  constructor(protected readonly repo: UsersRepository) {}

  isEmailExist = async (email: string) => {
    return this.repo.exists({ email });
  };


  async create(createUserDto: CreateUserDto): Promise<User> { 
      const existingUser = await this.isEmailExist(createUserDto.email);
      if (existingUser) {
        throw new BadRequestException('Email already exists');
      }

    //   const newUser = new this.userModel(createUserDto);
      const codeId = uuidv4();
      const newUser = await this.repo.create({
        ...createUserDto,
        codeId,

      });
      return newUser;

  }



  async findAll(query: string, current: number, pageSize: number) {
    const { filter, sort, population } = aqp(query);
    if(!filter.current) delete filter.current; // Remove current from filter if not provided
    if(!filter.pageSize) delete filter.pageSize;
    if(!current) current = 1;
    if(!pageSize) pageSize = 10;

    const totalItems = await this.repo.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / pageSize); 
    const skip = (current - 1) * pageSize;


    let q = this.repo.find(filter)
      .limit(pageSize)
      .skip(skip || (current - 1) * pageSize)
      .sort({ createdAt: -1 })
      .select('-password')
      .lean();

    if (sort) q = q.sort(sort as any);
    if (pageSize && skip) q = q.limit(pageSize).skip(skip);
    if (population) q = q.populate(population);
    
    const data = await q.exec();
    
    return {
      data,
      meta: {
        totalItems,
        totalPages,
        currentPage: current,
        pageSize
      }
    };
}


  async findById(codeId: string){
    const user = await this.repo.findById(codeId).select('-password');
    
    if (!user) {
      throw new NotFoundException(`User with ID ${codeId} not found`);
    }

    return user;
  }


  async findByEmail(email: string)  {
    const user = await this.repo.findByEmail(email);
    
    if (!user) {
      throw new NotFoundException(`User with email not found`);
    }

    return user;
  }


  async update(id: string, updateUserDto: UpdateUserDto){
    const user = await this.repo.findByIdAndUpdate(
      id,
      updateUserDto,
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  // Xóa user
  async delete(id: string){
    const user = await this.repo.findByIdAndDelete(id);

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return { message: 'User deleted successfully' };
  }



  async findByUsername(username: string): Promise<User> {
    const user = await this.repo.findByUsername(username);

    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }

    return user;
  }

  // Cập nhật trạng thái active
  async updateStatus(id: string, isActive: boolean): Promise<User> {
    const user = await this.repo.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    );

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }
}

