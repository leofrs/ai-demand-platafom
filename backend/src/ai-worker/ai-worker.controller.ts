// backend/src/ai-worker/ai-worker.controller.ts
import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AiWorkerService } from './ai-worker.service';

@Controller()
export class AiWorkerController {
  constructor(private readonly aiWorkerService: AiWorkerService) {}

  // Ouve o evento exato que foi disparado pelo DemandsService
  @EventPattern('demand.created')
  async handleDemandCreated(
    @Payload() data: { demandId: string; description: string },
  ) {
    await this.aiWorkerService.processDemand(data);
  }
}
