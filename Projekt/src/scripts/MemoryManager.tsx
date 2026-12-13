import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Tor,Punkt } from '@/scripts/Classes';
// Struktura pojedynczego pliku z zapisaną sesją na torze
//Tor

// Tworzymy dedykowany podfolder "tracks" w trwałej pamięci aplikacji
export const tracksDirectory = new Directory(Paths.document, 'tracks');
export function ensureTracksFolderExists(): void {
  if (!tracksDirectory.exists) {
    tracksDirectory.create();
  }
}

// 1. ZAPIS: Tworzy nowy plik .json i zapisuje w nim pełną trasę
export function saveTrackToFile(tor: Tor): string {
  ensureTracksFolderExists();

  const fileName = tor.getNazwa().replace(/[^a-zA-Z0-9_-]/g, '_')+'.json';
  const file = new File(tracksDirectory, fileName);

  // Zamieniamy obiekt na tekst JSON i zapisujemy na dysk telefonu
  file.write(JSON.stringify(tor));

  return fileName;
}

// 2. LISTA PLIKÓW: Zwraca nazwy wszystkich zapisanych przejazdów
export function listSavedTracks(): string[] {
  ensureTracksFolderExists();

  // .list() zwraca tablicę obiektów File i Directory — wybieramy tylko pliki .json
  return tracksDirectory
    .list()
    .filter((item): item is File => item instanceof File && item.name.endsWith('.json'))
    .map((file) => file.name);
}

// 3. WCZYTYWANIE: Odczytuje wybrany plik po nazwie i zamienia z powrotem na obiekt
export async function loadTrackFromFile(fileName: string): Promise<Tor> {
  const file = new File(tracksDirectory, fileName);

  if (!file.exists) {
    return new Tor('Nie znaleziono pliku', []);
  }

  const rawText = await file.text();
  const data = JSON.parse(rawText);
  let tor:Tor = new Tor(data.nazwa_, data.punkty_);
  if (typeof data.best_time_ === 'number' && data.best_time_Date_ !== undefined) {
    tor.setBestTime(data.best_time_, new Date(data.best_time_date_));
  } else if (typeof data.best_time_ === 'number') {
    tor.setBestTime(data.best_time_, new Date(data.best_time_date_ ?? 0));
  }

  
  if (Array.isArray(data.najlepsze_czasy_w_sektorach_)) {
    data.najlepsze_czasy_w_sektorach_.forEach((czas: number, indeks: number) => {
      tor.setNajlepszeCzasyWSektorach(czas, indeks);
    });
  }

  return tor;
}

// 4. EKSPORT NA KOMPUTER: Otwiera systemowe menu "Udostępnij" (Dysk Google, Mail, WhatsApp)
/*
export async function shareTrackFile(fileName: string): Promise<void> {
  const file = new File(tracksDirectory, fileName);

  if (!file.exists) {
    throw new Error('Plik sesji nie istnieje.');
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Wyeksportuj telemetrię przejazdu',
    });
  }
}
*/ 
// 5. USUWANIE: Trwale kasuje wybrany przejazd z pamięci telefonu
export function deleteTrackFile(fileName: string): void {
  const file = new File(tracksDirectory, fileName);
  if (file.exists) {
    file.delete();
    alert('Plik usunięty: ' + fileName);
  }else{
    alert('Nie znaleziono pliku: ' + fileName);
  }
}

export async function loadAllTracks(): Promise<Tor[]> {
  ensureTracksFolderExists();

  // Pobiera listę wszystkich plików i podfolderów z katalogu
  const elementy = tracksDirectory.list();

  // Wybiera wyłącznie pliki z rozszerzeniem .json
  const plikiJson = elementy.filter(
    (item): item is File => item instanceof File && item.name.endsWith('.json')
  );

  // Wczytuje wszystkie pliki jednocześnie i zwraca tablicę Tor[]
  const tory = await Promise.all(
    plikiJson.map((plik) => loadTrackFromFile(plik.name))
  );

  return tory;
}