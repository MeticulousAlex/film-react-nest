import { TskvLogger } from './tskv.logger';

describe('TskvLogger', () => {
  let logger: TskvLogger;

  beforeEach(() => {
    logger = new TskvLogger();
  });

  afterEach(() => jest.restoreAllMocks());

  describe('formatMessage', () => {
    it('разделяет поля табуляцией в виде key=value', () => {
      expect(logger.formatMessage('log', 'hello', 'ctx')).toBe(
        'level=log\tmessage=hello\toptionalParams=ctx',
      );
    });

    it('экранирует табуляции, переводы строк и обратные слеши', () => {
      const line = logger.formatMessage('log', 'a\tb\nc\\d');

      expect(line).toBe('level=log\tmessage=a\\tb\\nc\\\\d\toptionalParams=');
      expect(line.split('\t')).toHaveLength(3);
      expect(line).not.toContain('\n');
    });

    it('превращает нестроковые значения в строки', () => {
      expect(logger.formatMessage('log', { a: 1 }, 42)).toBe(
        'level=log\tmessage={"a":1}\toptionalParams=42',
      );
    });
  });

  describe('методы логгера', () => {
    it.each([
      ['log', 'log'],
      ['verbose', 'log'],
      ['debug', 'debug'],
      ['warn', 'warn'],
      ['error', 'error'],
      ['fatal', 'error'],
    ] as const)(
      '%s пишет в console.%s и экранирует параметры один раз',
      (method, output) => {
        const spy = jest.spyOn(console, output).mockImplementation();
        logger[method]('hi', 'a\tb\r\n', undefined);
        expect(spy).toHaveBeenCalledWith(
          `level=${method}\tmessage=hi\toptionalParams=a\\tb\\r\\n,undefined`,
        );
      },
    );
  });
});
