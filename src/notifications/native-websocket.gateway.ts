import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as WebSocket from 'ws';
import { Server } from 'ws';

/**
 * Servidor WebSocket NATIVO independiente para Postman
 *
 * IMPORTANTE: No usa @WebSocketGateway porque NestJS no soporta
 * múltiples adaptadores simultáneos. Este es un servidor manual.
 */
@Injectable()
export class NativeWebSocketGateway implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('NativeWebSocketGateway');
  private wss: Server;
  private clients: Set<WebSocket> = new Set();

  onModuleInit() {
    // Crear servidor WebSocket manual en puerto 3001
    this.wss = new Server({ port: 3001 });

    this.wss.on('listening', () => {
      this.logger.log('🚀 WebSocket Nativo inicializado en puerto 3001');
      this.logger.log('📡 URL: ws://localhost:3001');
      this.logger.log('✅ Compatible con Postman WebSocket');
    });

    this.wss.on('connection', (ws: WebSocket) => {
      this.clients.add(ws);
      this.logger.log(`✅ Cliente conectado. Total: ${this.clients.size}`);

      // Mensaje de bienvenida
      ws.send(
        JSON.stringify({
          event: 'connected',
          message: 'Conectado al servidor WebSocket nativo',
          timestamp: new Date().toISOString(),
          clientCount: this.clients.size,
        }),
      );

      // Manejo de mensajes del cliente
      ws.on('message', (message: string) => {
        this.logger.log(`📨 Mensaje recibido: ${message}`);
      });

      // Desconexión
      ws.on('close', () => {
        this.clients.delete(ws);
        this.logger.log(`❌ Cliente desconectado. Total: ${this.clients.size}`);
      });

      // Errores
      ws.on('error', (error) => {
        this.logger.error(`❌ Error en cliente: ${error.message}`);
        this.clients.delete(ws);
      });
    });

    this.wss.on('error', (error) => {
      this.logger.error(`❌ Error en servidor: ${error.message}`);
    });
  }

  onModuleDestroy() {
    this.logger.log('🛑 Cerrando servidor WebSocket...');
    this.wss?.close();
  }

  /**
   * Emite un evento a todos los clientes conectados
   */
  broadcast(event: string, data: any) {
    const message = JSON.stringify({
      event,
      data,
      timestamp: new Date().toISOString(),
    });

    for (const client of this.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }

    this.logger.log(`📤 Broadcast: ${event} a ${this.clients.size} clientes`);
  }

  /**
   * Obtiene el número de clientes conectados
   */
  getConnectedClients(): number {
    return this.clients.size;
  }
}
