import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DemandsService } from './demands.service';
import { PrismaService } from '../prisma/prisma.service';
import { ClientProxy } from '@nestjs/microservices';

describe('DemandsService', () => {
  let service: DemandsService;
  const prismaMock = {
    demand: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    task: {
      update: jest.fn(),
    },
  };

  const rabbitClientMock = {
    emit: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DemandsService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: 'AI_PROCESSING_SERVICE', useValue: rabbitClientMock as unknown as ClientProxy },
      ],
    }).compile();

    service = module.get<DemandsService>(DemandsService);
    jest.clearAllMocks();
  });

  it('creates a demand with priority', async () => {
    prismaMock.demand.create.mockResolvedValue({
      id: 'demand-1',
      title: 'Nova demanda',
      description: 'Descrição',
      priority: 'ALTA',
      status: 'PENDING',
    });

    await service.createDemand('user-1', 'Nova demanda', 'Descrição', 'ALTA');

    expect(prismaMock.demand.create).toHaveBeenCalledWith({
      data: {
        title: 'Nova demanda',
        description: 'Descrição',
        priority: 'ALTA',
        userId: 'user-1',
        status: 'PENDING',
      },
    });
    expect(rabbitClientMock.emit).toHaveBeenCalledWith('demand.created', {
      demandId: 'demand-1',
      description: 'Descrição',
    });
  });

  it('uses media as default priority when none is sent', async () => {
    prismaMock.demand.create.mockResolvedValue({
      id: 'demand-1',
      title: 'Nova demanda',
      description: 'Descrição',
      priority: 'MEDIA',
      status: 'PENDING',
    });

    await service.createDemand('user-1', 'Nova demanda', 'Descrição');

    expect(prismaMock.demand.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ priority: 'MEDIA' }),
      }),
    );
  });

  it('rejects invalid priority', async () => {
    await expect(
      service.createDemand('user-1', 'Nova demanda', 'Descrição', 'URGENTE'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('updates the demand priority only for the owner', async () => {
    prismaMock.demand.findFirst.mockResolvedValue({ id: 'demand-1' });
    prismaMock.demand.update.mockResolvedValue({ id: 'demand-1', priority: 'BAIXA' });

    await service.updateDemandPriority('demand-1', 'user-1', 'BAIXA');

    expect(prismaMock.demand.findFirst).toHaveBeenCalledWith({
      where: { id: 'demand-1', userId: 'user-1' },
    });
    expect(prismaMock.demand.update).toHaveBeenCalledWith({
      where: { id: 'demand-1' },
      data: { priority: 'BAIXA' },
    });
  });

  it('throws not found when the demand does not belong to the user', async () => {
    prismaMock.demand.findFirst.mockResolvedValue(null);

    await expect(
      service.updateDemandPriority('demand-1', 'user-1', 'BAIXA'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
