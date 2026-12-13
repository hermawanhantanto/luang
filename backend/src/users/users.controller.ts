import { Body, Controller, Get, Patch } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { updateProfileSchema, type UpdateProfile } from './users.schemas.js';
import { UsersService } from './users.service.js';

@Controller('me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  async me(@CurrentUser() user: AuthUser) {
    const profile = await this.users.getProfile(user.id);
    return profile;
  }

  @Patch()
  @ResponseMessage('Profile updated')
  async updateProfile(
    @CurrentUser() user: AuthUser,
    @Body({ schema: updateProfileSchema }) body: UpdateProfile,
  ) {
    const profile = await this.users.updateProfile(user.id, body);
    return profile;
  }
}
