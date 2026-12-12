import { Reflector } from '@nestjs/core';

// Usage: @ResponseMessage('Activity created') above a route handler
export const ResponseMessage = Reflector.createDecorator<string>();
