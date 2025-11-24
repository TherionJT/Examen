/**
 * DTO para notificaciones webhook
 */
export class WebhookNotificationDto {
  /**
   * Tipo de entidad afectada
   */
  entity: 'simulation' | 'request' | 'payment' | 'document';

  /**
   * Operación realizada
   */
  operation: 'created' | 'updated' | 'deleted';

  /**
   * ID del recurso afectado
   */
  resourceId: string;

  /**
   * Datos adicionales del recurso
   */
  data: any;

  /**
   * Timestamp de la operación
   */
  timestamp?: string;
}
