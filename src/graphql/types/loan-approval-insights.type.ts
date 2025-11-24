import { ObjectType, Field, Float, Int } from '@nestjs/graphql';

@ObjectType()
export class ApprovalStatistics {
  @Field(() => Int)
  totalSolicitudes: number;

  @Field(() => Int)
  aprobadas: number;

  @Field(() => Int)
  rechazadas: number;

  @Field(() => Int)
  pendientes: number;

  @Field(() => Float)
  tasaAprobacion: number;

  @Field(() => Float)
  montoPromedioAprobado: number;
}

@ObjectType()
export class LoanApprovalInsightsType {
  @Field(() => ApprovalStatistics)
  estadisticas: ApprovalStatistics;

  @Field(() => [String])
  recomendaciones: string[];

  @Field(() => Float)
  capacidadPrestamoMaxima: number;

  @Field(() => Int)
  plazoRecomendado: number;
}
