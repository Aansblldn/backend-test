import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async healthCheck() {
    const result = await this.prisma.$queryRaw`SELECT 1 as connected`;
    
    return {
      status: 'OK',
      database: 'connected',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('users')
  async getUsers() {
    const users = await this.prisma.user.findMany();
    return users;
  }
}