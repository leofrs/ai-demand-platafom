// backend/src/demands/demands.service.ts
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ClientProxy } from '@nestjs/microservices';
import { isPriority, type Priority } from './priority';

@Injectable()
export class DemandsService {
  constructor(
    private prisma: PrismaService,
    @Inject('AI_PROCESSING_SERVICE') private rabbitClient: ClientProxy,
  ) {}

  async createDemand(
    userId: string,
    title: string,
    description: string,
    priority?: string,
  ) {
    const normalizedPriority = this.normalizePriority(priority);

    // 1. Salva no banco como PENDING
    const demand = await this.prisma.demand.create({
      data: {
        title,
        description,
        priority: normalizedPriority,
        userId,
        status: 'PENDING',
      },
    });

    // 2. Envia para a fila do RabbitMQ de forma assíncrona
    this.rabbitClient.emit('demand.created', {
      demandId: demand.id,
      description: demand.description,
    });

    return demand;
  }

  async getUserDemands(userId: string) {
    return this.prisma.demand.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDemandById(demandId: string, userId: string) {
    return this.prisma.demand.findFirst({
      where: { id: demandId, userId },
      include: {
        epics: {
          include: {
            userStories: {
              include: {
                tasks: true, // Traz as tasks aninhadas
              },
            },
          },
        },
      },
    });
  }

  async updateDemandPriority(demandId: string, userId: string, priority: string) {
    const normalizedPriority = this.normalizePriority(priority);

    const demand = await this.prisma.demand.findFirst({
      where: { id: demandId, userId },
    });

    if (!demand) {
      throw new NotFoundException('Demanda não encontrada');
    }

    return this.prisma.demand.update({
      where: { id: demandId },
      data: { priority: normalizedPriority },
    });
  }

  async updateTaskStatus(taskId: string, status: string) {
    return this.prisma.task.update({
      where: { id: taskId },
      data: { status },
    });
  }

  private normalizePriority(priority?: string): Priority {
    if (!priority) {
      return 'MEDIA';
    }

    if (!isPriority(priority)) {
      throw new BadRequestException('Prioridade inválida');
    }

    return priority;
  }
}
