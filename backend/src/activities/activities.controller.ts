import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import {
  activityIdSchema,
  createActivitiesBatchSchema,
  createActivitySchema,
  updateActivitySchema,
  type CreateActivitiesBatch,
  type CreateActivity,
  type UpdateActivity,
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

  @Post('batch')
  @ResponseMessage('Activities added')
  async createBatch(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createActivitiesBatchSchema }) body: CreateActivitiesBatch,
  ) {
    const created = await this.activities.createMany(user.id, body.activities);
    return created;
  }

  @Patch(':id')
  @ResponseMessage('Activity updated')
  async update(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: activityIdSchema }) id: string,
    @Body({ schema: updateActivitySchema }) body: UpdateActivity,
  ) {
    const activity = await this.activities.update(user.id, id, body);
    return activity;
  }

  @Delete(':id')
  @ResponseMessage('Activity deleted')
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: activityIdSchema }) id: string,
  ) {
    await this.activities.remove(user.id, id);
  }
}
