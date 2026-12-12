import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';

@Controller('me')
export class UsersController {
  @Get()
  me(@CurrentUser() user: AuthUser) {
    const profile = { name: user.name, email: user.email };
    return profile;
  }
}
