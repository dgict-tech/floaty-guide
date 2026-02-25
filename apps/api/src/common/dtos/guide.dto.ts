import {
  IsString,
  IsArray,
  IsOptional,
  IsBoolean,
  IsMongoId,
  ValidateNested,
  Type,
} from 'class-validator';

export class TriggerDto {
  @IsString()
  type: string; // 'scroll-percentage', 'element-click', 'element-hover', 'time-delay'

  @IsString()
  value: string;
}

export class TargetHighlightDto {
  @IsOptional()
  padding?: number;

  @IsOptional()
  shape?: string;
}

export class StepTargetDto {
  @IsString()
  selector: string;

  @IsOptional()
  @IsString()
  action?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => TargetHighlightDto)
  highlight?: TargetHighlightDto;
}

export class StepAnimationDto {
  @IsOptional()
  @IsString()
  in?: string;

  @IsOptional()
  @IsString()
  out?: string;
}

export class GuideStepDto {
  @IsString()
  title: string;

  @IsString()
  content: string;

  @ValidateNested()
  @Type(() => StepTargetDto)
  target: StepTargetDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => StepAnimationDto)
  animation?: StepAnimationDto;
}

export class CreateGuideDto {
  @IsString()
  name: string;

  @IsMongoId()
  project: string;

  @IsOptional()
  @IsString()
  character?: string;

  @IsOptional()
  @IsBoolean()
  voiceEnabled?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TriggerDto)
  triggers?: TriggerDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GuideStepDto)
  steps: GuideStepDto[];
}

export class UpdateGuideDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  character?: string;

  @IsOptional()
  @IsBoolean()
  voiceEnabled?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TriggerDto)
  triggers?: TriggerDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GuideStepDto)
  steps?: GuideStepDto[];
}

export class GuideResponseDto {
  id: string;
  name: string;
  project: string;
  character: string;
  voiceEnabled: boolean;
  triggers: TriggerDto[];
  steps: GuideStepDto[];
  createdAt: Date;
}
