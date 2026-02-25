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
import { GuidesService } from './guides.service';
import { CreateGuideDto, UpdateGuideDto } from '../common/dtos';
import { JwtGuard } from '../common/guards';

@Controller('v1/guides')
@UseGuards(JwtGuard)
export class GuidesController {
  constructor(private guidesService: GuidesService) {}

  @Post()
  @HttpCode(201)
  async create(@Body() createGuideDto: CreateGuideDto, @Req() request) {
    return this.guidesService.create(createGuideDto, request.user.sub);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.guidesService.findById(id);
  }

  @Get('project/:projectId')
  async findByProject(@Param('projectId') projectId: string) {
    return this.guidesService.findByProject(projectId);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateGuideDto: UpdateGuideDto,
    @Req() request,
  ) {
    return this.guidesService.update(id, updateGuideDto, request.user.sub);
  }

  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id') id: string, @Req() request) {
    await this.guidesService.delete(id, request.user.sub);
  }

  @Post(':id/publish')
  async publish(
    @Param('id') id: string,
    @Body('projectId') projectId: string,
    @Req() request,
  ) {
    return this.guidesService.publish(id, request.user.sub, projectId);
  }
}
