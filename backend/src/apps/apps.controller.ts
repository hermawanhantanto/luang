import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { createAppsSchema, type CreateApps } from './apps.schemas.js';
import { AppsService } from './apps.service.js';

@Controller('apps')
export class AppsController {
  constructor(private readonly apps: AppsService) {}

  @Get()
  async list(@CurrentUser() user: AuthUser) {
    const apps = await this.apps.list(user.id);
    return apps;
  }

  @Post()
  @ResponseMessage('Apps added')
  async create(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createAppsSchema }) body: CreateApps,
  ) {
    const apps = await this.apps.create(user.id, body);
    return apps;
  }
}
