import { BadRequestException } from '@nestjs/common';
import { OrderService } from './order.service';
import { FilmsRepository } from '../repository/films.repository';
import { TicketDto } from './dto/order.dto';

const ticket = (row: number, seat: number): TicketDto => ({
  film: 'f1',
  session: 's1',
  daytime: 'd',
  row,
  seat,
  price: 350,
});

describe('OrderService', () => {
  const repository: jest.Mocked<FilmsRepository> = {
    findAll: jest.fn(),
    findSchedule: jest.fn(),
    takeSeats: jest.fn(),
    releaseSeats: jest.fn(),
  };
  const service = new OrderService(repository);
  const order = (...tickets: TicketDto[]) => ({
    email: 'a@b.c',
    phone: '+7',
    tickets,
  });

  beforeEach(() => jest.resetAllMocks());

  it('занимает места в формате row:seat и возвращает билеты с id', async () => {
    repository.takeSeats.mockResolvedValue(true);

    const res = await service.create(order(ticket(1, 2), ticket(1, 3)));

    expect(repository.takeSeats).toHaveBeenCalledWith('f1', 's1', ['1:2']);
    expect(repository.takeSeats).toHaveBeenCalledWith('f1', 's1', ['1:3']);
    expect(res.total).toBe(2);
    expect(res.items.every((t) => typeof t.id === 'string')).toBe(true);
  });

  it('отклоняет заказ с одинаковыми местами, не трогая хранилище', async () => {
    await expect(
      service.create(order(ticket(1, 2), ticket(1, 2))),
    ).rejects.toThrow(BadRequestException);
    expect(repository.takeSeats).not.toHaveBeenCalled();
  });

  it('при занятом месте освобождает уже взятые и отклоняет весь заказ', async () => {
    repository.takeSeats
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);

    await expect(
      service.create(order(ticket(1, 1), ticket(2, 2))),
    ).rejects.toThrow(BadRequestException);
    expect(repository.releaseSeats).toHaveBeenCalledTimes(1);
    expect(repository.releaseSeats).toHaveBeenCalledWith('f1', 's1', ['1:1']);
  });
});
