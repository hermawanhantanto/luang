import { Body, Controller, Post } from '@nestjs/common';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { AuthService } from './auth.service.js';
import { signUpSchema, type SignUp } from './auth.schemas.js';

@Controller()
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('sign-up')
  @ResponseMessage('Successfully register to the luang!')
  async signUp(@Body({ schema: signUpSchema }) body: SignUp) {
    const user = await this.auth.signUp(body);
    return user;
  }
}
