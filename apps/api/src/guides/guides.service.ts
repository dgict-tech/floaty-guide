import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Guide } from '../database/schemas';
import { CreateGuideDto, UpdateGuideDto } from '../common/dtos';
import { ProjectsService } from '../projects/projects.service';

@Injectable()
export class GuidesService {
  constructor(
    @InjectModel('Guide') private guideModel: Model<Guide>,
    private projectsService: ProjectsService,
  ) {}

  async create(createGuideDto: CreateGuideDto, userId: string): Promise<Guide> {
    // Validate project ownership
    const isOwner = await this.projectsService.validateProjectOwnership(
      createGuideDto.project,
      userId,
    );

    if (!isOwner) {
      throw new HttpException('Unauthorized', HttpStatus.FORBIDDEN);
    }

    // Sanitize steps content
    const sanitizedSteps = createGuideDto.steps.map((step) => ({
      ...step,
      order: step.order || createGuideDto.steps.indexOf(step) + 1,
    }));

    return this.guideModel.create({
      ...createGuideDto,
      steps: sanitizedSteps,
      project: new Types.ObjectId(createGuideDto.project),
    });
  }

  async findById(id: string): Promise<Guide | null> {
    return this.guideModel.findById(id).populate('project');
  }

  async findByProject(projectId: string): Promise<Guide[]> {
    return this.guideModel
      .find({ project: new Types.ObjectId(projectId) })
      .sort({ createdAt: -1 });
  }

  async update(
    id: string,
    updateGuideDto: UpdateGuideDto,
    userId: string,
  ): Promise<Guide> {
    const guide = await this.guideModel.findById(id);

    if (!guide) {
      throw new HttpException('Guide not found', HttpStatus.NOT_FOUND);
    }

    // Verify project ownership
    const isOwner = await this.projectsService.validateProjectOwnership(
      guide.project.toString(),
      userId,
    );

    if (!isOwner) {
      throw new HttpException('Unauthorized', HttpStatus.FORBIDDEN);
    }

    return this.guideModel.findByIdAndUpdate(id, updateGuideDto, { new: true });
  }

  async delete(id: string, userId: string): Promise<void> {
    const guide = await this.guideModel.findById(id);

    if (!guide) {
      throw new HttpException('Guide not found', HttpStatus.NOT_FOUND);
    }

    // Verify project ownership
    const isOwner = await this.projectsService.validateProjectOwnership(
      guide.project.toString(),
      userId,
    );

    if (!isOwner) {
      throw new HttpException('Unauthorized', HttpStatus.FORBIDDEN);
    }

    await this.guideModel.findByIdAndDelete(id);
  }

  async publish(id: string, userId: string, projectId: string): Promise<Guide> {
    // Verify project ownership
    const isOwner = await this.projectsService.validateProjectOwnership(
      projectId,
      userId,
    );

    if (!isOwner) {
      throw new HttpException('Unauthorized', HttpStatus.FORBIDDEN);
    }

    // This would also update the project's activeGuide field
    // That's handled in the projects service or via a transaction
    return this.guideModel.findByIdAndDelete(id);
  }

  async getGuideByProjectId(projectId: string): Promise<Guide | null> {
    // Get the active guide for a project
    const guides = await this.guideModel
      .find({ project: new Types.ObjectId(projectId) })
      .sort({ updatedAt: -1 })
      .limit(1);

    return guides[0] || null;
  }
}
