import { IsString, IsNumber, IsArray, IsOptional, IsInt, Min, Max, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMentorDto {
  @ApiPropertyOptional({ example: 'Experienced software developer with 10+ years in web development' })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ example: 50 })
  @IsNumber()
  hourlyRate: number;

  @ApiProperty({ example: ['JavaScript', 'React', 'Node.js'] })
  @IsArray()
  @IsString({ each: true })
  subjects: string[];
}

export class UpdateMentorDto {
  @ApiPropertyOptional({ example: 'Updated bio' })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiPropertyOptional({ example: 60 })
  @IsNumber()
  @IsOptional()
  hourlyRate?: number;

  @ApiPropertyOptional({ example: ['TypeScript', 'Vue.js'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  subjects?: string[];

  @ApiPropertyOptional({ example: 4.5 })
  @IsNumber()
  @IsOptional()
  averageRating?: number;

  @ApiPropertyOptional({ example: 10 })
  @IsInt()
  @IsOptional()
  totalSessions?: number;
}

export class CreateAvailabilityDto {
  @ApiProperty({ example: 1, description: 'Day of week (0 = Sunday, 6 = Saturday)' })
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @ApiProperty({ example: '09:00', description: 'Start time (HH:mm format)' })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
  startTime: string;

  @ApiProperty({ example: '17:00', description: 'End time (HH:mm format)' })
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
  endTime: string;
}
