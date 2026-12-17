import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  let controller: FilmsController;
  const service = { findAll: jest.fn(), findSchedule: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: service }],
    }).compile();
    controller = module.get(FilmsController);
  });

  it('findAll возвращает список фильмов из сервиса', async () => {
    const list = { total: 1, items: [{ id: 'f1' }] };
    service.findAll.mockResolvedValue(list);

    await expect(controller.findAll()).resolves.toBe(list);
  });

  it('findSchedule передаёт id фильма в сервис и возвращает расписание', async () => {
    const schedule = { total: 0, items: [] };
    service.findSchedule.mockResolvedValue(schedule);

    await expect(controller.findSchedule('f1')).resolves.toBe(schedule);
    expect(service.findSchedule).toHaveBeenCalledWith('f1');
  });

  it('findSchedule пробрасывает ошибку сервиса, если фильма нет', async () => {
    service.findSchedule.mockRejectedValue(new NotFoundException());

    await expect(controller.findSchedule('nope')).rejects.toThrow(
      NotFoundException,
    );
  });
});
