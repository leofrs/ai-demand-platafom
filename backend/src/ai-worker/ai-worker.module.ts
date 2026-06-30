import { Module } from '@nestjs/common';
import { AiWorkerService } from './ai-worker.service';
import { AiWorkerController } from './ai-worker.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from 'src/notifications/notifications.module';

@Module({
  imports: [PrismaModule, NotificationsModule],
  providers: [AiWorkerService],
  controllers: [AiWorkerController],
})
export class AiWorkerModule {}
