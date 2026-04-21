import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schema/user.schema/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  isEmailExist = async (email: string) => {
    return this.userModel.exists({ email });
  };


  async create(createUserDto: CreateUserDto): Promise<User> { 
      const existingUser = await this.isEmailExist(createUserDto.email);
      if (existingUser) {
        throw new BadRequestException('Email already exists');
      }

    //   const newUser = new this.userModel(createUserDto);
      const codeId = uuidv4();
      const newUser = await this.userModel.create({
        ...createUserDto,
        codeId,
        // codeExpire: new Date(Date.now() + 15 * 60 * 1000) // Code expires in 15 minutes
      });
      return newUser;
    //   return await newUser.save();
    // } catch (error) {
    //   if (error instanceof BadRequestException) {
    //     throw error;
    //   }
    //   throw new BadRequestException('Failed to create user');
    // }
  }


  // Lấy tất cả user
  async findAll(query: string, current: number, pageSize: number) {
    const { filter, sort, population } = aqp(query);
    if(!filter.current) delete filter.current; // Remove current from filter if not provided
    if(!filter.pageSize) delete filter.pageSize;
    if(!current) current = 1;
    if(!pageSize) pageSize = 10;

    const totalItems = await this.userModel.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / pageSize); 
    const skip = (current - 1) * pageSize;

    // build query using repository helper (repo returns queryable object)
    let q = this.userModel.find(filter)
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

  // Lấy user theo ID
  async findById(id: string){
    const user = await this.userModel.findById(id).select('-password');
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  // Lấy user theo email
  async findByEmail(email: string) {
    const user = await this.userModel.findOne({ email });
    
    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }

    return user;
  }

  // Cập nhật user
  async update(id: string, updateUserDto: UpdateUserDto){
    const user = await this.userModel.findByIdAndUpdate(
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
  async delete(id: string): Promise<{ message: string }> {
    const user = await this.userModel.findByIdAndDelete(id);

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return { message: 'User deleted successfully' };
  }


  // Tìm user by username
  async findByUsername(username: string): Promise<User> {
    const user = await this.userModel.findOne({ username });

    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }

    return user;
  }

  // Cập nhật trạng thái active
  async updateStatus(id: string, isActive: boolean): Promise<User> {
    const user = await this.userModel.findByIdAndUpdate(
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
function aqp(query: string): { filter: any; sort: any; population: any; } {
  throw new Error('Function not implemented.');
}

