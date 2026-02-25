import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtGuard } from '../common/guards';

@Controller('v1/users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  @UseGuards(JwtGuard)
  async getProfile(@Req() request) {
    return this.usersService.findById(request.user.sub);
  }

  @Get('me/projects')
  @UseGuards(JwtGuard)
  async getUserProjects(@Req() request) {
    const user = await this.usersService.getUserProjects(request.user.sub);
    return user.projects;
  }

  @Put('me')
  @UseGuards(JwtGuard)
  async updateProfile(@Req() request, @Body() updateData: any) {
    return this.usersService.updateProfile(request.user.sub, updateData);
  }

  @Delete('me')
  @UseGuards(JwtGuard)
  async deleteAccount(@Req() request) {
    await this.usersService.deleteUser(request.user.sub);
    return { message: 'Account deleted successfully' };
  }

  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}
