import { describe, expect, it } from 'vitest';
import { isValidEmail, sanitizeUrl, validatePassword } from '../src/utils/validation';
import { validateBackupPayload } from '../src/database/syncEngine';
import { csvEscape } from '../src/utils/sanitize';

describe('validation & security utils', () => {
  it('memvalidasi email dan password', () => {
    expect(isValidEmail('siswa@tugasin.id')).toBe(true);
    expect(isValidEmail('bukan-email')).toBe(false);
    expect(validatePassword('12345').valid).toBe(false);
    expect(validatePassword('Belajar2026').valid).toBe(true);
  });

  it('menolak skema URL berbahaya seperti javascript:', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeUrl('https://contoh.id')).toBe('https://contoh.id/');
  });

  it('memvalidasi struktur backup JSON', () => {
    expect(validateBackupPayload({ foo: 'bar' }).valid).toBe(false);
    expect(
      validateBackupPayload({
        app: 'TUGASIN!',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        data: { tasks: [], subjects: [], calendarEvents: [], studySessions: [], notes: [] },
      }).valid
    ).toBe(true);
  });

  it('meng-escape nilai CSV dengan benar', () => {
    expect(csvEscape('Matematika, Wajib')).toBe('"Matematika, Wajib"');
  });
});
