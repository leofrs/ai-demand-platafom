// backend/src/demands/demands.module.ts
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DemandsService } from './demands.service';
import { DemandsController } from './demands.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    // Registra a conexão com a fila do RabbitMQ
    ClientsModule.register([
      {
        name: 'AI_PROCESSING_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://admin:adminpassword@localhost:5672'],
          queue: 'ai_demands_queue',
          queueOptions: {
            durable: true, // Não perde os dados se o RabbitMQ reiniciar
          },
        },
      },
    ]),
  ],
  controllers: [DemandsController],
  providers: [DemandsService],
})
export class DemandsModule {}
