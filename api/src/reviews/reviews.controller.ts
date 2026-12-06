import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { ReviewsService } from './reviews.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req: any, @Body() body: any) {
    return this.reviewsService.create(req.user.sub, body);
  }

  @Get('mentor/:mentorId')
  findMentorReviews(@Param('mentorId') mentorId: string) {
    return this.reviewsService.findMentorReviews(mentorId);
  }
}