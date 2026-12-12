import { Reflector } from '@nestjs/core';

/**
 * Sets the `message` of a successful response for one route.
 *
 * @example
 * ```ts
 * @Post()
 * @ResponseMessage('Activity created')
 * create() {}
 * ```
 */
export const ResponseMessage = Reflector.createDecorator<string>();
