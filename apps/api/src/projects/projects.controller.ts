import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto } from '../common/dtos';
import { JwtGuard } from '../common/guards';

@Controller('v1/projects')
@UseGuards(JwtGuard)
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Post()
  @HttpCode(201)
  async create(@Body() createProjectDto: CreateProjectDto, @Req() request) {
    return this.projectsService.create(createProjectDto, request.user.sub);
  }

  @Get()
  async findByOwner(@Req() request) {
    return this.projectsService.findByOwner(request.user.sub);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.projectsService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Req() request,
  ) {
    return this.projectsService.update(id, updateProjectDto, request.user.sub);
  }

  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id') id: string, @Req() request) {
    await this.projectsService.delete(id, request.user.sub);
  }
}
