import { Injectable, Logger } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';
import { NativeWebSocketGateway } from './native-websocket.gateway';
import { WebhookNotificationDto } from './dto/webhook-notification.dto';

/**
 * Servicio intermediario entre REST y WebSocket
 * 
 * RESPONSABILIDADES:
 * - Recibir notificaciones desde el REST (vía WebhookController)
 * - Aplicar lógica de transformación y enriquecimiento de datos
 * - Emitir notificaciones a AMBOS gateways (Socket.IO + WebSocket nativo)
 * - Registrar logs de auditoría
 */
@Injectable()
export class WebhookService {
  private readonly logger = new Logger('WebhookService');
  private notificationHistory: WebhookNotificationDto[] = [];

  constructor(
    private readonly notificationsGateway: NotificationsGateway,
    private readonly nativeGateway: NativeWebSocketGateway,
  ) {}

  /**
   * Procesa una notificación entrante desde el REST
   * 
   * FLUJO:
   * 1. Valida los datos entrantes
   * 2. Enriquece la notificación con metadata adicional
   * 3. Registra en el historial
   * 4. Emite al WebSocketGateway
   * 
   * @param notification - Datos de la notificación
   */
  async processNotification(notification: WebhookNotificationDto): Promise<void> {
    this.logger.log(`📥 Webhook recibido: ${notification.entity}.${notification.operation}`);
    this.logger.debug(`📦 ResourceId: ${notification.resourceId}`);

    // Enriquecer notificación con timestamp si no existe
    if (!notification.timestamp) {
      notification.timestamp = new Date().toISOString();
    }

    // Aplicar lógica adicional según el tipo de entidad
    const enrichedNotification = this.enrichNotification(notification);

    // Guardar en historial (últimas 100 notificaciones)
    this.notificationHistory.unshift(enrichedNotification);
    if (this.notificationHistory.length > 100) {
      this.notificationHistory.pop();
    }

    // Construir nombre del evento para WebSocket
    const eventName = `${notification.entity}:${notification.operation}`;

    const payload = {
      id: this.generateNotificationId(),
      ...enrichedNotification,
    };

    // Emitir a Socket.IO Gateway
    this.notificationsGateway.emitNotification(eventName, payload);

    // Emitir a WebSocket nativo (Postman compatible)
    this.nativeGateway.broadcast(eventName, payload);

    this.logger.log(`✅ Notificación procesada y emitida a ambos gateways: ${eventName}`);
  }

  /**
   * Enriquece la notificación con lógica adicional
   */
  private enrichNotification(notification: WebhookNotificationDto): WebhookNotificationDto {
    const enriched = { ...notification };

    // Lógica específica por tipo de entidad
    switch (notification.entity) {
      case 'simulation':
        enriched.data = {
          ...notification.data,
          message: this.getSimulationMessage(notification.operation),
        };
        break;

      case 'request':
        enriched.data = {
          ...notification.data,
          message: this.getRequestMessage(notification.operation, notification.data),
        };
        break;

      case 'payment':
        enriched.data = {
          ...notification.data,
          message: this.getPaymentMessage(notification.operation),
        };
        break;

      case 'document':
        enriched.data = {
          ...notification.data,
          message: this.getDocumentMessage(notification.operation, notification.data),
        };
        break;
    }

    return enriched;
  }

  /**
   * Genera mensajes para simulaciones
   */
  private getSimulationMessage(operation: string): string {
    switch (operation) {
      case 'created':
        return '💰 Nueva simulación de préstamo creada';
      case 'updated':
        return '🔄 Simulación actualizada con nuevo cronograma';
      case 'deleted':
        return '🗑️ Simulación eliminada';
      default:
        return 'Operación en simulación';
    }
  }

  /**
   * Genera mensajes para solicitudes
   */
  private getRequestMessage(operation: string, data: any): string {
    switch (operation) {
      case 'created':
        return `📝 Nueva solicitud de préstamo: ${data.fullName || 'Cliente'}`;
      case 'updated':
        if (data.status === 'approved') {
          return `✅ Solicitud aprobada: ${data.fullName || 'Cliente'}`;
        }
        if (data.status === 'rejected') {
          return `❌ Solicitud rechazada: ${data.fullName || 'Cliente'}`;
        }
        return `📋 Solicitud actualizada: ${data.fullName || 'Cliente'}`;
      case 'deleted':
        return '🗑️ Solicitud eliminada';
      default:
        return 'Operación en solicitud';
    }
  }

  /**
   * Genera mensajes para cronogramas de pago
   */
  private getPaymentMessage(operation: string): string {
    switch (operation) {
      case 'updated':
        return '💳 Cronograma de pago actualizado';
      case 'deleted':
        return '🗑️ Cronograma eliminado';
      default:
        return 'Operación en cronograma';
    }
  }

  /**
   * Genera mensajes para documentos
   */
  private getDocumentMessage(operation: string, data: any): string {
    switch (operation) {
      case 'created':
        return `📎 Nuevo documento adjunto: ${data.documentType || 'documento'}`;
      case 'updated':
        return `📝 Documento actualizado: ${data.documentType || 'documento'}`;
      case 'deleted':
        return '🗑️ Documento eliminado';
      default:
        return 'Operación en documento';
    }
  }

  /**
   * Genera un ID único para la notificación
   */
  private generateNotificationId(): string {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Obtiene el historial de notificaciones
   */
  getNotificationHistory(): WebhookNotificationDto[] {
    return this.notificationHistory;
  }

  /**
   * Obtiene estadísticas del webhook
   */
  getStats() {
    const connectedClients = this.notificationsGateway.getConnectedClientsCount();
    const totalNotifications = this.notificationHistory.length;

    // Agrupar por entidad
    const byEntity = this.notificationHistory.reduce((acc, notif) => {
      acc[notif.entity] = (acc[notif.entity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Agrupar por operación
    const byOperation = this.notificationHistory.reduce((acc, notif) => {
      acc[notif.operation] = (acc[notif.operation] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      connectedClients,
      totalNotifications,
      byEntity,
      byOperation,
      lastNotification: this.notificationHistory[0] || null,
    };
  }
}
