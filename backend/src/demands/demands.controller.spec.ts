import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { DemandsController } from './demands.controller';
import { DemandsService } from './demands.service';
import { AuthGuard } from '../auth/auth.guard';

describe('DemandsController', () => {
  let controller: DemandsController;
  const demandsServiceMock = {
    createDemand: jest.fn(),
    getUserDemands: jest.fn(),
    getDemandById: jest.fn(),
    updateDemandPriority: jest.fn(),
    updateTaskStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DemandsController],
      providers: [
        { provide: DemandsService, useValue: demandsServiceMock },
        { provide: AuthGuard, useValue: { canActivate: jest.fn(() => true) } },
        { provide: JwtService, useValue: { verifyAsync: jest.fn() } },
      ],
    }).compile();

    controller = module.get<DemandsController>(DemandsController);
    jest.clearAllMocks();
  });

  it('creates a demand with priority', async () => {
    demandsServiceMock.createDemand.mockResolvedValue({ id: 'demand-1' });

    const result = await controller.createDemand(
      { user: { userId: 'user-1' } } as any,
      { title: 'Nova demanda', description: 'Descrição', priority: 'ALTA' },
    );

    expect(demandsServiceMock.createDemand).toHaveBeenCalledWith(
      'user-1',
      'Nova demanda',
      'Descrição',
      'ALTA',
    );
    expect(result).toEqual({ id: 'demand-1' });
  });

  it('updates demand priority', async () => {
    demandsServiceMock.updateDemandPriority.mockResolvedValue({
      id: 'demand-1',
      priority: 'BAIXA',
    });

    const result = await controller.updateDemandPriority(
      { user: { userId: 'user-1' } } as any,
      'demand-1',
      { priority: 'BAIXA' },
    );

    expect(demandsServiceMock.updateDemandPriority).toHaveBeenCalledWith(
      'demand-1',
      'user-1',
      'BAIXA',
    );
    expect(result).toEqual({ id: 'demand-1', priority: 'BAIXA' });
  });
});
