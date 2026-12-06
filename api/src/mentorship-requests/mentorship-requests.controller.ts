import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { MentorshipRequestsService } from './mentorship-requests.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('mentorship-requests')
@UseGuards(JwtAuthGuard)
export class MentorshipRequestsController {
  constructor(
    private readonly requestsService: MentorshipRequestsService,
  ) {}

  @Post()
  create(@Req() req: any, @Body() body: any) {
    return this.requestsService.create(req.user.sub, body);
  }

  @Get('me')
  findMyRequests(@Req() req: any) {
    return this.requestsService.findMyRequests(req.user.sub);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Req() req: any,
    @Body() body: { status: string },
  ) {
    return this.requestsService.updateStatus(
      id,
      req.user.sub,
      req.user.role,
      body.status,
    );
  }
}