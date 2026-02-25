import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../database/schemas';

@Injectable()
export class UsersService {
  constructor(@InjectModel('User') private userModel: Model<User>) {}

  async findById(id: string): Promise<User> {
    return this.userModel.findById(id).select('-password -refreshToken');
  }

  async findByEmail(email: string): Promise<User> {
    return this.userModel.findOne({ email }).select('-password -refreshToken');
  }

  async updateProfile(id: string, updateData: Partial<User>): Promise<User> {
    const { password, refreshToken, ...safeData } = updateData;
    return this.userModel
      .findByIdAndUpdate(id, safeData, { new: true })
      .select('-password -refreshToken');
  }

  async getUserProjects(id: string): Promise<User> {
    return this.userModel
      .findById(id)
      .populate('projects')
      .select('-password -refreshToken');
  }

  async deleteUser(id: string): Promise<void> {
    await this.userModel.findByIdAndDelete(id);
  }
}
