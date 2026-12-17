import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { FilmsController } from '../src/films/films.controller';
import { FilmsService } from '../src/films/films.service';
import { OrderController } from '../src/order/order.controller';
import { OrderService } from '../src/order/order.service';
import { FilmsRepository } from '../src/repository/films.repository';

describe('HTTP API афиши', () => {
  let app: INestApplication;
  const repository = {
    findAll: jest.fn(),
    findSchedule: jest.fn(),
    takeSeats: jest.fn(),
    releaseSeats: jest.fn(),
  };
  const ticket = {
    film: 'f1',
    session: 's1',
    row: 1,
    seat: 2,
    price: 350,
    daytime: 'd',
  };
  const order = { email: 'a@example.org', phone: '+7', tickets: [ticket] };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [FilmsController, OrderController],
      providers: [
        FilmsService,
        OrderService,
        { provide: FilmsRepository, useValue: repository },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/afisha');
    await app.listen(0, '127.0.0.1');
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /films возвращает фильмы и их количество', async () => {
    const items = [{ id: 'f1' }];
    repository.findAll.mockResolvedValueOnce(items);
    await request(app.getHttpServer())
      .get('/api/afisha/films')
      .expect(200, { items, total: 1 });
  });

  it('GET /films/:id/schedule различает пустое расписание и отсутствующий фильм', async () => {
    repository.findSchedule
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(null);
    await request(app.getHttpServer())
      .get('/api/afisha/films/f1/schedule')
      .expect(200, { items: [], total: 0 });
    await request(app.getHttpServer())
      .get('/api/afisha/films/f2/schedule')
      .expect(404);
    expect(repository.findSchedule).toHaveBeenLastCalledWith('f2');
  });

  it('POST /order выдаёт билет и отклоняет повторную покупку занятого места', async () => {
    repository.takeSeats
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);
    const response = await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send(order)
      .expect(201);
    expect(response.body).toEqual({
      items: [{ ...ticket, id: expect.any(String) }],
      total: 1,
    });
    await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send(order)
      .expect(400);
  });
});
