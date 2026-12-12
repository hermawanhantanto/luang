import { Reflector } from '@nestjs/core';

/** Sets the `message` of a successful response for one route. */
export const ResponseMessage = Reflector.createDecorator<string>();
