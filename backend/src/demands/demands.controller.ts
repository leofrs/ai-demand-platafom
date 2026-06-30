import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Patch,
  UseGuards,
  Request,
} from '@nestjs/common';
import { DemandsService } from './demands.service';
import { AuthGuard } from '../auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('demands')
export class DemandsController {
  constructor(private readonly demandsService: DemandsService) {}

  @Post()
  createDemand(
    @Request() req,
    @Body() body: { title: string; description: string; priority?: string },
  ) {
    // req.user.userId vem do payload do JWT que configuramos no AuthGuard
    return this.demandsService.createDemand(
      req.user.userId,
      body.title,
      body.description,
      body.priority,
    );
  }

  @Get()
  getDemands(@Request() req) {
    return this.demandsService.getUserDemands(req.user.userId);
  }

  @Get(':id')
  getDemandById(@Request() req, @Param('id') id: string) {
    return this.demandsService.getDemandById(id, req.user.userId);
  }

  @Patch(':id/priority')
  updateDemandPriority(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { priority: string },
  ) {
    return this.demandsService.updateDemandPriority(id, req.user.userId, body.priority);
  }

  @Patch('tasks/:taskId')
  updateTaskStatus(
    @Param('taskId') taskId: string,
    @Body() body: { status: string },
  ) {
    return this.demandsService.updateTaskStatus(taskId, body.status);
  }
}
