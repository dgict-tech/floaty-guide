import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  Req,
  Body,
  HttpCode,
  Query,
} from '@nestjs/common';
import { SdkService } from './sdk.service';
import { JwtGuard } from '../common/guards';

@Controller('v1')
export class SdkController {
  constructor(private sdkService: SdkService) {}

  /**
   * PUBLIC endpoint - used by widget.js to fetch guide configuration
   * No auth required, but validates against project domain
   */
  @Get('sdk/:projectId')
  async getGuideConfig(
    @Param('projectId') projectId: string,
    @Query('origin') origin?: string,
  ) {
    // TODO: Validate origin against project domains
    return this.sdkService.getGuideConfig(projectId);
  }

  /**
   * PUBLIC endpoint - used by widget to validate API key
   */
  @Post('sdk/validate-key')
  async validateKey(@Body('apiKey') apiKey: string) {
    const result = await this.sdkService.validateApiKey(apiKey);
    return result;
  }

  /**
   * Get CDN assets manifest
   */
  @Get('sdk/assets')
  async getCdnAssets() {
    return this.sdkService.getCdnAssets();
  }

  /**
   * Authenticated endpoints for dashboard
   */
  @Post('projects/:projectId/api-keys')
  @UseGuards(JwtGuard)
  @HttpCode(201)
  async generateApiKey(
    @Param('projectId') projectId: string,
    @Body('name') name: string,
    @Req() request,
  ) {
    return this.sdkService.generateApiKey(projectId, request.user.sub, name);
  }

  @Get('projects/:projectId/api-keys')
  @UseGuards(JwtGuard)
  async listApiKeys(@Param('projectId') projectId: string) {
    return this.sdkService.listApiKeys(projectId);
  }

  @Delete('projects/:projectId/api-keys/:keyId')
  @UseGuards(JwtGuard)
  @HttpCode(204)
  async revokeApiKey(
    @Param('projectId') projectId: string,
    @Param('keyId') keyId: string,
  ) {
    await this.sdkService.revokeApiKey(keyId, projectId);
  }
}
