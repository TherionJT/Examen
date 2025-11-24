import { Controller, Post, Body, Get, HttpCode, Logger } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { WebhookNotificationDto } from './dto/webhook-notification.dto';

/**
 * Controlador de Webhook para notificaciones
 * 
 * ARQUITECTURA: REST → WebhookController → WebhookService → WebSocketGateway
 * 
 * Este controlador actúa como intermediario entre el REST y WebSocket:
 * - Recibe notificaciones desde el controlador REST
 * - Delega el procesamiento al WebhookService
 * - NO comunica directamente con el WebSocketGateway
 */
@Controller('webhook')
export class WebhookController {
  private readonly logger = new Logger('WebhookController');

  constructor(private readonly webhookService: WebhookService) {}

  /**
   * POST /webhook/notificaciones
   * 
   * Endpoint principal para recibir notificaciones desde el REST
   * 
   * Llamado por:
   * - LoanController al crear/actualizar simulaciones
   * - LoanController al crear/actualizar solicitudes
   * - LoanController al crear/actualizar cronogramas
   * - LoanController al crear/actualizar documentos
   * 
   * @param notification - Datos de la notificación
   */
  @Post('notificaciones')
  @HttpCode(200)
  async receiveNotification(
    @Body() notification: WebhookNotificationDto,
  ): Promise<{ success: boolean; message: string }> {
    this.logger.log(`📨 Webhook invocado: ${notification.entity}.${notification.operation}`);

    try {
      // Delegar al servicio para procesamiento
      await this.webhookService.processNotification(notification);

      return {
        success: true,
        message: `Notificación ${notification.entity}.${notification.operation} procesada correctamente`,
      };
    } catch (error) {
      this.logger.error(`❌ Error procesando webhook: ${error.message}`);
      throw error;
    }
  }

  /**
   * GET /webhook/notificaciones/history
   * 
   * Obtiene el historial de notificaciones procesadas (últimas 100)
   */
  @Get('notificaciones/history')
  async getNotificationHistory() {
    return {
      history: this.webhookService.getNotificationHistory(),
    };
  }

  /**
   * GET /webhook/stats
   * 
   * Obtiene estadísticas del sistema de notificaciones
   */
  @Get('stats')
  async getWebhookStats() {
    return this.webhookService.getStats();
  }
}
