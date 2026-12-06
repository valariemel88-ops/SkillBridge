import {
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import { ProfilesService } from './profiles.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('profiles')
@UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get('me')
  getMyProfile(@Req() req: any) {
    return this.profilesService.getMyProfile(req.user.sub);
  }

  @Patch('me')
  updateMyProfile(@Req() req: any, @Body() body: any) {
    return this.profilesService.updateMyProfile(req.user.sub, body);
  }
}