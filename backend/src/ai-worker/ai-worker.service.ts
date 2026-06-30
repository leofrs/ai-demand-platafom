// backend/src/ai-worker/ai-worker.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import OpenAI from 'openai';

@Injectable()
export class AiWorkerService {
  private readonly logger = new Logger(AiWorkerService.name);
  private openai: OpenAI;

  constructor(
    private prisma: PrismaService,
    private notificationsGateway: NotificationsGateway,
  ) {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async processDemand(data: { demandId: string; description: string }) {
    const demand = await this.prisma.demand.findUnique({
      where: { id: data.demandId },
      select: { userId: true },
    });

    if (!demand) return;

    await this.prisma.demand.update({
      where: { id: data.demandId },
      data: { status: 'PROCESSING' },
    });

    // Avisa o front que começou
    this.notificationsGateway.sendDemandUpdate(demand.userId, {
      demandId: data.demandId,
      status: 'PROCESSING',
    });

    try {
      // 1. Chamada para a OpenAI pedindo um JSON estruturado
      const prompt = `
        Você é um Product Owner experiente. Quebre a seguinte demanda de software em Épicos, User Stories e Tasks.
        Retorne ESTRITAMENTE um objeto JSON neste formato:
        {
          "epics": [
            {
              "title": "Nome do Epico",
              "description": "Descrição",
              "userStories": [
                {
                  "title": "Nome da Story",
                  "description": "Como [usuario], quero [ação] para [valor]",
                  "tasks": [
                    { "title": "Nome da Task", "description": "Detalhe técnico" }
                  ]
                }
              ]
            }
          ]
        }
        
        Demanda: ${data.description}
      `;

      const completion = await this.openai.chat.completions.create({
        messages: [{ role: 'system', content: prompt }],
        model: 'gpt-4o-mini', // Modelo rápido, barato e inteligente
        response_format: { type: 'json_object' },
      });

      // 2. Extração e Parse do JSON
      const resultText = completion.choices[0].message.content;

      if (!resultText) {
        console.info('Nenhum resultado retornado da OpenAI');
        return;
      }

      const parsedData = JSON.parse(resultText);

      // 3. Salvando no banco de forma encadeada (Nested Writes do Prisma)
      for (const epic of parsedData.epics) {
        await this.prisma.epic.create({
          data: {
            title: epic.title,
            description: epic.description,
            demandId: data.demandId,
            userStories: {
              create: epic.userStories.map((story) => ({
                title: story.title,
                description: story.description,
                tasks: {
                  create: story.tasks.map((task) => ({
                    title: task.title,
                    description: task.description,
                  })),
                },
              })),
            },
          },
        });
      }

      this.logger.log(`Demanda ${data.demandId} quebrada e salva com sucesso!`);

      await this.prisma.demand.update({
        where: { id: data.demandId },
        data: { status: 'DONE' },
      });

      this.notificationsGateway.sendDemandUpdate(demand.userId, {
        demandId: data.demandId,
        status: 'DONE',
        message: `Demanda ${data.demandId} quebrada e salva com sucesso!`,
      });
    } catch (error) {
      this.logger.error(`Erro na IA da demanda ${data.demandId}:`, error);

      await this.prisma.demand.update({
        where: { id: data.demandId },
        data: { status: 'ERROR' },
      });

      this.notificationsGateway.sendDemandUpdate(demand.userId, {
        demandId: data.demandId,
        status: 'ERROR',
      });
    }
  }
}
