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

import { SessionsService } from './sessions.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('sessions')
@UseGuards(JwtAuthGuard)
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  create(@Req() req: any, @Body() body: any) {
    return this.sessionsService.create(req.user.sub, body);
  }

  @Get('me')
  findMySessions(@Req() req: any) {
    return this.sessionsService.findMySessions(req.user.sub);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Req() req: any,
    @Body() body: { status: string },
  ) {
    return this.sessionsService.updateStatus(
      id,
      req.user.sub,
      body.status,
    );
  }
}