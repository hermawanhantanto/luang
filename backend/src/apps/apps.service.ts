import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateApps } from './apps.schemas.js';

const appSelect = {
  id: true,
  packageName: true,
  label: true,
  limitMinutes: true,
  isActive: true,
} satisfies Prisma.AppSelect;

@Injectable()
export class AppsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Inserts the apps as active, in one statement. An app the user already
   * has is skipped and keeps its limit. Returns only the inserted apps.
   */
  async create(userId: string, { apps }: CreateApps) {
    const created = await this.prisma.app.createManyAndReturn({
      data: apps.map((app) => ({ ...app, userId, isActive: true })),
      skipDuplicates: true,
      select: appSelect,
    });
    return created;
  }
}
