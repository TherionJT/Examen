import { Module } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';
import { NativeWebSocketGateway } from './native-websocket.gateway';
import { WebhookService } from './webhook.service';
import { WebhookController } from './webhook.controller';

/**
 * Módulo de notificaciones en tiempo real
 * 
 * Contiene:
 * - NotificationsGateway: WebSocket Socket.IO (puerto 3000/notifications)
 * - NativeWebSocketGateway: WebSocket nativo (puerto 3001) - Compatible con Postman
 * - WebhookService: Lógica de intermediación
 * - WebhookController: Endpoint REST para recibir notificaciones
 */
@Module({
  providers: [NotificationsGateway, NativeWebSocketGateway, WebhookService],
  controllers: [WebhookController],
  exports: [WebhookService], // Exportar para usar en otros módulos si es necesario
})
export class NotificationsModule {}
