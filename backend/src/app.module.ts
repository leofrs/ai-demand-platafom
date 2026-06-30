import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { DemandsModule } from './demands/demands.module';
import { AiWorkerModule } from './ai-worker/ai-worker.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [PrismaModule, UsersModule, AuthModule, DemandsModule, AiWorkerModule, NotificationsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
