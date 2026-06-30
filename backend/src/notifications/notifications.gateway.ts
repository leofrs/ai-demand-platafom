// backend/src/notifications/notifications.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } }) // Permite que o React (porta 5173) conecte
export class NotificationsGateway {
  @WebSocketServer()
  server!: Server;

  // Quando o frontend carregar, ele envia o ID do usuário para entrar numa "sala" exclusiva
  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() userId: string,
  ) {
    client.join(userId);
    console.log(`User ${userId} joined room`);
  }

  // Método que o nosso Worker chamará para avisar o front
  sendDemandUpdate(
    userId: string,
    payload: { demandId: string; status: string; message?: string },
  ) {
    // Dispara a mensagem apenas para a "sala" do usuário específico
    this.server.to(userId).emit('demandUpdated', payload);
  }
}
