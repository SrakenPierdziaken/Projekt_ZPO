import { Tor, Punkt } from './Classes';
import { describe, test, expect } from '@jest/globals';
describe('Klasa Tor', () => {
  test('poprawnie zapisuje nazwę toru i zlicza sektory', () => {
    const przykladowePunkty: Punkt[] = [
      { lat: 50.0647, lng: 19.9450, spd: 80, ms: 1000, czy_sek: false },
      { lat: 50.0650, lng: 19.9455, spd: 95, ms: 2000, czy_sek: true },
      { lat: 50.0655, lng: 19.9460, spd: 110, ms: 3000, czy_sek: true },
    ];

    const tor = new Tor('Tor Kielce', przykladowePunkty);

    expect(tor.getNazwa()).toBe('Tor Kielce');
    expect(tor.getIloscSektorow()).toBe(2);
  });
});