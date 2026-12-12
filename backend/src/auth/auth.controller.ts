import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { AuthService } from './auth.service.js';
import {
  refreshTokenSchema,
  signInSchema,
  signUpSchema,
  type RefreshTokenBody,
  type SignIn,
  type SignUp,
} from './auth.schemas.js';
import { Public } from './public.decorator.js';
import { TokensService } from './tokens.service.js';

@Public()
@Controller()
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly tokens: TokensService,
  ) {}

  @Post('sign-up')
  @ResponseMessage('Successfully signed up')
  async signUp(@Body({ schema: signUpSchema }) body: SignUp) {
    const user = await this.auth.signUp(body);
    return user;
  }

  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Successfully signed in')
  async signIn(@Body({ schema: signInSchema }) body: SignIn) {
    const tokens = await this.auth.signIn(body);
    return tokens;
  }

  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Token refreshed')
  async refreshToken(
    @Body({ schema: refreshTokenSchema }) body: RefreshTokenBody,
  ) {
    const tokens = await this.tokens.rotate(body.refreshToken);
    return tokens;
  }
}
