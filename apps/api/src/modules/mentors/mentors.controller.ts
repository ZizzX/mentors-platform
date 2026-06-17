import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { MentorsService } from './mentors.service';
import {
  CreateMentorDto,
  UpdateMentorDto,
  CreateAvailabilityDto,
} from './dto/mentor.dto';
import { RolesGuard } from '../admin/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('mentors')
@Controller('mentors')
export class MentorsController {
  constructor(private readonly mentorsService: MentorsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all mentors' })
  @ApiQuery({ name: 'subject', required: false })
  @ApiQuery({ name: 'minPrice', required: false })
  @ApiQuery({ name: 'maxPrice', required: false })
  async findAll(
    @Query('subject') subject?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
  ) {
    return this.mentorsService.findAll({
      subject,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    });
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current mentor profile' })
  async getMyProfile(@Request() req) {
    return this.mentorsService.findByUserId(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get mentor by ID' })
  async findOne(@Param('id') id: string) {
    return this.mentorsService.findById(id);
  }

  @Get(':id/availability')
  @ApiOperation({ summary: 'Get mentor availability' })
  async getAvailability(@Param('id') id: string) {
    return this.mentorsService.getAvailability(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create mentor profile' })
  async create(@Request() req, @Body() createMentorDto: CreateMentorDto) {
    return this.mentorsService.create(req.user.id, createMentorDto);
  }

  @Put('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update mentor profile' })
  async update(@Request() req, @Body() updateMentorDto: UpdateMentorDto) {
    return this.mentorsService.update(req.user.id, updateMentorDto);
  }

  @Post('me/availability')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add availability slot' })
  async addAvailability(
    @Request() req,
    @Body() createAvailabilityDto: CreateAvailabilityDto,
  ) {
    return this.mentorsService.addAvailability(req.user.id, createAvailabilityDto);
  }

  @Delete('me/availability/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove availability slot' })
  async removeAvailability(@Request() req, @Param('id') id: string) {
    return this.mentorsService.removeAvailability(req.user.id, id);
  }

  @Get('admin/all')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all mentors (admin)' })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAllAdmin(@Query('search') search?: string) {
    return this.mentorsService.findAllAdmin(search);
  }

  @Put('admin/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update mentor (admin)' })
  async updateAdmin(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMentorDto: UpdateMentorDto,
  ) {
    return this.mentorsService.updateById(id, updateMentorDto);
  }

  @Delete('admin/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete mentor (admin)' })
  async removeAdmin(@Param('id', ParseUUIDPipe) id: string) {
    await this.mentorsService.removeById(id);
    return { message: 'Mentor deleted successfully' };
  }
}
