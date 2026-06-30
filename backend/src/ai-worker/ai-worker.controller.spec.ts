import { Test, TestingModule } from '@nestjs/testing';
import { AiWorkerController } from './ai-worker.controller';

describe('AiWorkerController', () => {
  let controller: AiWorkerController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiWorkerController],
    }).compile();

    controller = module.get<AiWorkerController>(AiWorkerController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
