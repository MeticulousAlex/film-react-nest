import { Injectable } from '@nestjs/common';
import { JsonLogger } from './json.logger';

// Tab-separated key=value; values are flat strings, so tabs, newlines and backslashes are escaped.
const escape = (value: unknown): string =>
  (typeof value === 'string' ? value : JSON.stringify(value) ?? String(value))
    .replace(/\\/g, '\\\\')
    .replace(/\t/g, '\\t')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r');

@Injectable()
export class TskvLogger extends JsonLogger {
  formatMessage(
    level: string,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return [
      `level=${escape(level)}`,
      `message=${escape(message)}`,
      `optionalParams=${optionalParams.map(escape).join(',')}`,
    ].join('\t');
  }
}
