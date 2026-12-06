import { Controller, Get, Param, Query } from '@nestjs/common';
import { MentorsService } from './mentors.service.js';

@Controller('mentors')
export class MentorsController {
  constructor(private readonly mentorsService: MentorsService) {}

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('skillId') skillId?: string,
  ) {
    return this.mentorsService.findAll(search, skillId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mentorsService.findOne(id);
  }
}