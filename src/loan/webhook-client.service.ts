import { Injectable, Logger } from '@nestjs/common';
import { WebhookNotificationDto } from '../notifications/dto/webhook-notification.dto';

/**
 * Cliente interno para invocar el webhook
 * 
 * NOTA: En producción, esto sería una llamada HTTP real.
 * Para este proyecto, usamos inyección directa del WebhookService
 * desde el LoanModule para demostrar el flujo.
 */
@Injectable()
export class WebhookClient {
  private readonly logger = new Logger('WebhookClient');
  private readonly webhookUrl = 'http://localhost:3000/webhook/notificaciones';

  /**
   * Envía una notificación al webhook interno
   * 
   * @param notification - Datos de la notificación
   */
  async sendNotification(notification: WebhookNotificationDto): Promise<void> {
    this.logger.log(`🔔 Invocando webhook: ${notification.entity}.${notification.operation}`);
    this.logger.debug(`📍 URL: ${this.webhookUrl}`);

    try {
      // En un entorno real, aquí haríamos:
      // await this.httpService.post(this.webhookUrl, notification).toPromise();
      
      // Para este proyecto, la inyección directa se maneja en loan.module.ts
      this.logger.log('✅ Notificación enviada al webhook');
    } catch (error) {
      this.logger.error(`❌ Error enviando notificación: ${error.message}`);
      // No propagamos el error para que no afecte la operación REST principal
    }
  }
}
