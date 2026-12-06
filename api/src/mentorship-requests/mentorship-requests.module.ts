import { Module } from '@nestjs/common';

import { MentorshipRequestsController } from './mentorship-requests.controller.js';
import { MentorshipRequestsService } from './mentorship-requests.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [MentorshipRequestsController],
  providers: [MentorshipRequestsService],
  exports: [MentorshipRequestsService],
})
export class MentorshipRequestsModule {}