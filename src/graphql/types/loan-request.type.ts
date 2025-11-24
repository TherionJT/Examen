import { ObjectType, Field, Float, Int } from '@nestjs/graphql';
import { LoanDocumentType } from './loan-document.type';

@ObjectType()
export class LoanRequestType {
  @Field(() => String)
  id: string;

  @Field(() => Float)
  montoSolicitado: number;

  @Field(() => Int)
  plazoMeses: number;

  @Field()
  proposito: string;

  @Field(() => Float)
  ingresoMensual: number;

  @Field()
  estado: string;

  @Field()
  fechaSolicitud: string;

  @Field(() => [LoanDocumentType])
  documentos: LoanDocumentType[];

  // Campos de transformación/análisis
  @Field(() => Float)
  relacionDeudaIngreso: number;

  @Field(() => Int)
  documentosPendientes: number;

  @Field(() => Int)
  documentosAprobados: number;

  @Field(() => Boolean)
  documentacionCompleta: boolean;

  @Field()
  estadoDetallado: string;
}
