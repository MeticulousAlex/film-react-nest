import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  afterEach(() => jest.restoreAllMocks());

  describe('formatMessage', () => {
    it('сериализует уровень, сообщение и параметры в JSON', () => {
      const line = logger.formatMessage('log', 'hello', 'ctx', 42);

      expect(JSON.parse(line)).toEqual({
        level: 'log',
        message: 'hello',
        optionalParams: ['ctx', 42],
      });
    });

    it('возвращает пустой список параметров, если их нет', () => {
      expect(
        JSON.parse(logger.formatMessage('warn', 'm')).optionalParams,
      ).toEqual([]);
    });
  });

  describe('методы логгера', () => {
    it.each([
      ['log', 'log', 'log'],
      ['verbose', 'log', 'verbose'],
      ['debug', 'debug', 'debug'],
      ['warn', 'warn', 'warn'],
      ['error', 'error', 'error'],
      ['fatal', 'error', 'fatal'],
    ] as const)(
      '%s пишет в console.%s JSON с уровнем %s',
      (method, consoleMethod, level) => {
        const spy = jest.spyOn(console, consoleMethod).mockImplementation();

        logger[method]('msg', 'ctx');

        expect(spy).toHaveBeenCalledTimes(1);
        expect(JSON.parse(spy.mock.calls[0][0])).toEqual({
          level,
          message: 'msg',
          optionalParams: ['ctx'],
        });
      },
    );
  });
});
