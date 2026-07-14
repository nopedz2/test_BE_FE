import { Injectable } from '@nestjs/common';
import { db } from '../database';
import { CreateUserDto } from './dto/create-user.dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}
  async findByEmailWithPassword(email: string) {
    const [rows]: any = await db.query('SELECT * FROM users WHERE email = ?', [
      email,
    ]);

    return rows[0];
  }
  async findByUsername(username: string) {
    const [rows]: any = await db.query(
      'SELECT id FROM users WHERE username = ?',
      [username],
    );

    return rows[0];
  }

  async findByEmail(email: string) {
    const [rows]: any = await db.query('SELECT id FROM users WHERE email = ?', [
      email,
    ]);

    return rows[0];
  }

  async createUser(data: CreateUserDto) {
    await db.query(
      `INSERT INTO users
      (id, username, email, password, status, createdAt, updatedAt)
      VALUES(UUID(), ?, ?, ?, 'ACTIVE', NOW(), NOW())`,
      [data.username, data.email, data.password],
    );
  }

  async findAll(limit = 1000, offset = 0) {
    const [rows] = await db.query(
      `SELECT id, username, email, status, createdAt, updatedAt
     FROM users
     LIMIT ? OFFSET ?`,
      [limit, offset],
    );

    return rows;
  }

  async findById(id: string) {
    return this.repo.findOne({
      where: { id },
      select: ['id', 'username', 'email', 'status', 'createdAt', 'updatedAt'],
    });
  }

  async updateUser(id: string, data: Partial<CreateUserDto>) {
    await db.query(
      `UPDATE users
       SET email = COALESCE(?, email),    
           password = COALESCE(?, password),
           updatedAt = NOW()
       WHERE id = ?`,
      [data.email || null, data.password || null, id],
    );
  }

  async softDelete(id: string) {
    await db.query(
      `UPDATE users
       SET status = 'INACTIVE',
           updatedAt = NOW()
       WHERE id = ?`,
      [id],
    );
  }
  //lưu accessTokenHash và refreshTokenHash
  async saveAuthTokens(
    id: string,
    accessTokenHash: string,
    refreshTokenHash: string,
  ) {
    await db.query(
      `UPDATE users
     SET accessTokenHash = ?,
         refreshTokenHash = ?,
         updatedAt = NOW()
     WHERE id = ?`,
      [accessTokenHash, refreshTokenHash, id],
    );
  }
  async findByIdWithRefreshToken(id: string) {
    const [rows]: any = await db.query(
      `SELECT id, username, email, status, refreshTokenHash
     FROM users
     WHERE id = ?`,
      [id],
    );

    return rows[0];
  }
  async updateAccessToken(id: string, accessTokenHash: string) {
    await db.query(
      `UPDATE users
     SET accessTokenHash = ?,
         updatedAt = NOW()
     WHERE id = ?`,
      [accessTokenHash, id],
    );
  }
  async clearAuthTokens(id: string) {
    await db.query(
      `UPDATE users
     SET accessTokenHash = NULL,
         refreshTokenHash = NULL,
         updatedAt = NOW()
     WHERE id = ?`,
      [id],
    );
  }
  async findByIdWithAccessToken(id: string, accessTokenHash: string) {
    const [rows]: any = await db.query(
      `SELECT id, email, status
     FROM users
     WHERE id = ?
       AND accessTokenHash = ?`,
      [id, accessTokenHash],
    );

    return rows[0];
  }
}
