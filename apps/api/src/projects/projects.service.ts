import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Project } from '../database/schemas';
import { CreateProjectDto, UpdateProjectDto } from '../common/dtos';

@Injectable()
export class ProjectsService {
  constructor(@InjectModel('Project') private projectModel: Model<Project>) {}

  async create(
    createProjectDto: CreateProjectDto,
    userId: string,
  ): Promise<Project> {
    return this.projectModel.create({
      ...createProjectDto,
      owner: new Types.ObjectId(userId),
    });
  }

  async findById(id: string): Promise<Project> {
    return this.projectModel
      .findById(id)
      .populate('owner', '-password -refreshToken')
      .populate('activeGuide');
  }

  async findByOwner(userId: string): Promise<Project[]> {
    return this.projectModel
      .find({ owner: new Types.ObjectId(userId) })
      .populate('activeGuide');
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    userId: string,
  ): Promise<Project | null> {
    const project = await this.projectModel.findById(id);

    if (!project) {
      throw new HttpException('Project not found', HttpStatus.NOT_FOUND);
    }

    if (project.owner.toString() !== userId) {
      throw new HttpException('Unauthorized', HttpStatus.FORBIDDEN);
    }

    return this.projectModel.findByIdAndUpdate(id, updateProjectDto, {
      new: true,
    });
  }

  async delete(id: string, userId: string): Promise<void> {
    const project = await this.projectModel.findById(id);

    if (!project) {
      throw new HttpException('Project not found', HttpStatus.NOT_FOUND);
    }

    if (project.owner.toString() !== userId) {
      throw new HttpException('Unauthorized', HttpStatus.FORBIDDEN);
    }

    await this.projectModel.findByIdAndDelete(id);
  }

  async validateProjectOwnership(
    projectId: string,
    userId: string,
  ): Promise<boolean> {
    const project = await this.projectModel.findOne({
      _id: new Types.ObjectId(projectId),
      owner: new Types.ObjectId(userId),
    });

    return !!project;
  }

  async validateDomain(projectId: string, domain: string): Promise<boolean> {
    const project = await this.projectModel.findById(projectId);
    if (!project) return false;
    return project.domains.includes(domain);
  }
}
