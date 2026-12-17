import 'dotenv/config';
import { DynamicModule, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FilmsRepository } from './films.repository';
import { Film as MongoFilm, FilmSchema } from './mongo/film.schema';
import { MongoFilmsRepository } from './mongo/mongo.films.repository';
import { Film } from './postgres/film.entity';
import { Schedule } from './postgres/schedule.entity';
import { PostgresFilmsRepository } from './postgres/postgres.films.repository';

@Module({})
export class RepositoryModule {
  static forRoot(): DynamicModule {
    const driver = process.env.DATABASE_DRIVER;
    if (driver === 'mongodb') return mongodb;
    if (driver === 'postgres') return postgres;
    throw new Error('DATABASE_DRIVER must be "mongodb" or "postgres"');
  }
}

const mongodb: DynamicModule = {
  module: RepositoryModule,
  global: true,
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('DATABASE_URL'),
      }),
    }),
    MongooseModule.forFeature([{ name: MongoFilm.name, schema: FilmSchema }]),
  ],
  providers: [{ provide: FilmsRepository, useClass: MongoFilmsRepository }],
  exports: [FilmsRepository],
};

const postgres: DynamicModule = {
  module: RepositoryModule,
  global: true,
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = new URL(config.getOrThrow<string>('DATABASE_URL'));
        return {
          type: 'postgres',
          host: url.hostname,
          port: Number(url.port || 5432),
          database: url.pathname.slice(1),
          username: config.get<string>(
            'DATABASE_USERNAME',
            decodeURIComponent(url.username),
          ),
          password: config.get<string>(
            'DATABASE_PASSWORD',
            decodeURIComponent(url.password),
          ),
          entities: [Film, Schedule],
        };
      },
    }),
    TypeOrmModule.forFeature([Film, Schedule]),
  ],
  providers: [{ provide: FilmsRepository, useClass: PostgresFilmsRepository }],
  exports: [FilmsRepository],
};
