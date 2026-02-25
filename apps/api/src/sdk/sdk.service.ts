import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Guide, ApiKey } from '../database/schemas';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SdkService {
  private readonly CACHE_TTL = 86400; // 24 hours

  constructor(
    @InjectModel('Guide') private guideModel: Model<Guide>,
    @InjectModel('ApiKey') private apiKeyModel: Model<ApiKey>,
    private configService: ConfigService,
  ) {}

  /**
   * Get guide configuration for the SDK
   * This is called by the widget.js script on client sites
   */
  async getGuideConfig(projectId: string) {
    try {
      const guide = await this.guideModel
        .findOne({ project: new Types.ObjectId(projectId) })
        .sort({ updatedAt: -1 })
        .lean();

      if (!guide) {
        throw new HttpException(
          'No guide found for this project',
          HttpStatus.NOT_FOUND,
        );
      }

      // Return only necessary fields for the SDK
      return {
        id: guide._id,
        character: guide.character,
        voiceEnabled: guide.voiceEnabled,
        triggers: guide.triggers,
        steps: guide.steps.map((step) => ({
          id: step._id,
          title: step.title,
          content: step.content,
          target: step.target,
          animation: step.animation,
          order: step.order,
        })),
        ai: guide.ai,
      };
    } catch (error) {
      throw new HttpException(
        'Failed to load guide configuration',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Validate API key for SDK requests
   */
  async validateApiKey(
    apiKey: string,
  ): Promise<{ projectId: string; isValid: boolean }> {
    try {
      // Find API keys and check hash
      const keys = await this.apiKeyModel.find({ isActive: true }).lean();

      for (const key of keys) {
        const isMatch = await bcrypt.compare(apiKey, key.keyHash);
        if (isMatch) {
          // Update last used timestamp
          await this.apiKeyModel.updateOne(
            { _id: key._id },
            { lastUsed: new Date() },
          );
          return {
            projectId: key.projectId.toString(),
            isValid: true,
          };
        }
      }

      return { projectId: '', isValid: false };
    } catch (error) {
      return { projectId: '', isValid: false };
    }
  }

  /**
   * Generate a new API key for a project
   */
  async generateApiKey(
    projectId: string,
    userId: string,
    name: string,
  ): Promise<{ key: string; keyHash: string }> {
    // Generate random key
    const key = this.generateRandomKey();
    const keyHash = await bcrypt.hash(key, 10);

    await this.apiKeyModel.create({
      projectId: new Types.ObjectId(projectId),
      keyHash,
      name,
      isActive: true,
    });

    // Only return the plaintext key once during creation
    return { key, keyHash };
  }

  /**
   * List API keys for a project
   */
  async listApiKeys(projectId: string) {
    return this.apiKeyModel
      .find({ projectId: new Types.ObjectId(projectId) })
      .select('-keyHash') // Don't return hashes
      .lean();
  }

  /**
   * Revoke an API key
   */
  async revokeApiKey(keyId: string, projectId: string): Promise<void> {
    const result = await this.apiKeyModel.updateOne(
      {
        _id: new Types.ObjectId(keyId),
        projectId: new Types.ObjectId(projectId),
      },
      { isActive: false },
    );

    if (result.matchedCount === 0) {
      throw new HttpException('API key not found', HttpStatus.NOT_FOUND);
    }
  }

  /**
   * Get CDN assets manifest for the SDK
   */
  async getCdnAssets() {
    return {
      cdnUrl: this.configService.get<string>('app.cdnUrl'),
      characters: [
        {
          id: 'lottie-character-1',
          name: 'Assistant',
          url: '/characters/assistant.json',
        },
        {
          id: 'lottie-character-2',
          name: 'Guide',
          url: '/characters/guide.json',
        },
        {
          id: 'lottie-character-3',
          name: 'Helper',
          url: '/characters/helper.json',
        },
      ],
      animations: {
        'slide-in-left': '/animations/slide-in-left.json',
        'slide-out-right': '/animations/slide-out-right.json',
        'fade-in': '/animations/fade-in.json',
        'fade-out': '/animations/fade-out.json',
        'bounce-in': '/animations/bounce-in.json',
      },
    };
  }

  private generateRandomKey(length: number = 32): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `fg_${result}`;
  }
}
