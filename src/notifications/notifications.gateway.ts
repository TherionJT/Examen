import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

/**
 * Gateway de WebSocket para notificaciones en tiempo real
 * 
 * ARQUITECTURA: REST → Webhook → WebSocket → Clientes
 * 
 * - Emite eventos globales sin rooms
 * - No recibe comunicación directa del REST
 * - Solo recibe eventos desde el WebhookService
 */
@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/notifications',
  transports: ['websocket', 'polling'],
})
export class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('NotificationsGateway');
  private connectedClients = 0;

  /**
   * Hook ejecutado cuando el gateway se inicializa
   */
  afterInit(server: Server) {
    this.logger.log('🚀 WebSocket Gateway inicializado');
    this.logger.log('📡 Namespace: /notifications');
    this.logger.log('🔗 Conectar en: ws://localhost:3000/notifications');
  }

  /**
   * Hook ejecutado cuando un cliente se conecta
   */
  handleConnection(client: Socket) {
    this.connectedClients++;
    this.logger.log(`✅ Cliente conectado: ${client.id}`);
    this.logger.log(`👥 Clientes activos: ${this.connectedClients}`);

    // Emitir evento de bienvenida al cliente específico
    client.emit('connection:success', {
      message: 'Conectado al sistema de notificaciones',
      clientId: client.id,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Hook ejecutado cuando un cliente se desconecta
   */
  handleDisconnect(client: Socket) {
    this.connectedClients--;
    this.logger.log(`❌ Cliente desconectado: ${client.id}`);
    this.logger.log(`👥 Clientes activos: ${this.connectedClients}`);
  }

  /**
   * Emite una notificación global a todos los clientes conectados
   * 
   * Este método es llamado SOLO por el WebhookService
   * 
   * @param event - Nombre del evento (ej: 'loan:created', 'request:updated')
   * @param data - Datos de la notificación
   */
  emitNotification(event: string, data: any) {
    this.logger.log(`📢 Emitiendo evento global: ${event}`);
    this.logger.debug(`📦 Datos: ${JSON.stringify(data)}`);

    // Emitir a TODOS los clientes conectados (broadcast global)
    this.server.emit(event, data);

    this.logger.log(`✅ Notificación enviada a ${this.connectedClients} cliente(s)`);
  }

  /**
   * Obtiene el número de clientes conectados
   */
  getConnectedClientsCount(): number {
    return this.connectedClients;
  }
}
