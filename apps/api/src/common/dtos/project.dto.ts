import { IsString, IsArray, IsOptional, IsMongoId } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  name: string;

  @IsArray()
  @IsString({ each: true })
  domains: string[];
}

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  domains?: string[];

  @IsOptional()
  @IsMongoId()
  activeGuide?: string;
}

export class ProjectResponseDto {
  id: string;
  name: string;
  owner: string;
  domains: string[];
  activeGuide: string | null;
  createdAt: Date;
}
