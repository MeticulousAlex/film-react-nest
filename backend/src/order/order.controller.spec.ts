import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/order.dto';

describe('OrderController', () => {
  let controller: OrderController;
  const service = { create: jest.fn() };
  const order: CreateOrderDto = {
    email: 'a@b.c',
    phone: '+7',
    tickets: [
      { film: 'f1', session: 's1', daytime: 'd', row: 1, seat: 2, price: 350 },
    ],
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: service }],
    }).compile();
    controller = module.get(OrderController);
  });

  it('create передаёт заказ в сервис и возвращает его ответ', async () => {
    const result = { total: 1, items: [{ ...order.tickets[0], id: 't1' }] };
    service.create.mockResolvedValue(result);

    await expect(controller.create(order)).resolves.toBe(result);
    expect(service.create).toHaveBeenCalledWith(order);
  });

  it('create пробрасывает ошибку сервиса при занятом месте', async () => {
    service.create.mockRejectedValue(new BadRequestException());

    await expect(controller.create(order)).rejects.toThrow(BadRequestException);
  });
});
