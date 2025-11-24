import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class LoanDocumentType {
  @Field(() => String)
  id: string;

  @Field()
  tipoDocumento: string;

  @Field()
  nombreArchivo: string;

  @Field()
  rutaArchivo: string;

  @Field()
  fechaSubida: string;

  @Field()
  estado: string;

  // Campos transformados
  @Field()
  estadoValidacion: string;

  @Field(() => Boolean)
  esValido: boolean;
}
