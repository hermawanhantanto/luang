import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import {
  createActivitySchema,
  type CreateActivity,
} from './activities.schemas.js';
import { ActivitiesService } from './activities.service.js';

@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activities: ActivitiesService) {}

  @Get('today')
  async listToday(@CurrentUser() user: AuthUser) {
    const activities = await this.activities.listToday(user.id);
    return activities;
  }

  @Post()
  @ResponseMessage('Activity added')
  async create(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createActivitySchema }) body: CreateActivity,
  ) {
    const created = await this.activities.create(user.id, body);
    return created;
  }
}
