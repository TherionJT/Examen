import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { LoanResolver } from './resolvers/loan.resolver';
import { RestApiService } from './services/rest-api.service';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/graphql/schema.gql'),
      sortSchema: true,
      playground: true,
      introspection: true,
      context: ({ req }) => ({ req }),
      csrfPrevention: false, // Deshabilitar CSRF para Postman
    }),
  ],
  providers: [LoanResolver, RestApiService],
  exports: [RestApiService],
})
export class GraphqlModule {}
