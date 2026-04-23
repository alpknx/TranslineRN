import {isValidIin} from '../src/shared/lib/iin';

describe('isValidIin', () => {
  it('accepts a valid IIN (pass-1 checksum)', () => {
    // 850101300005 — pass 1 remainder = 5, matches control
    expect(isValidIin('850101300005')).toBe(true);
  });

  it('accepts a valid IIN that requires pass-2 checksum', () => {
    // 900101450006 — pass 1 remainder = 10, pass 2 remainder = 6
    expect(isValidIin('900101450006')).toBe(true);
  });

  it('rejects an IIN with wrong checksum', () => {
    expect(isValidIin('850101300001')).toBe(false);
  });

  it('rejects non-digit input', () => {
    expect(isValidIin('85010130000a')).toBe(false);
  });

  it('rejects wrong length', () => {
    expect(isValidIin('85010130')).toBe(false);
    expect(isValidIin('8501013000056')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(isValidIin('')).toBe(false);
  });
});
