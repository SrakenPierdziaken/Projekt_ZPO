import { useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { BleManager, Device, Subscription } from 'react-native-ble-plx';

export interface GpsPacket {
  lat: number;
  lng: number;
  spd: number;
  hdg: number;
  sat: number;
  ms: number;
}

export type BleStatus = 'SCANNING' | 'CONNECTED' | 'DISCONNECTED';

const DEVICE_NAME = 'TrackTimer-GPS';
const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
const CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';

class BleGpsClient {
  private manager: BleManager;
  private connectedDevice: Device | null = null;
  private monitorSub: Subscription | null = null;
  private disconnectSub: Subscription | null = null;

  // Ostatni znany stan przechowywany w pamięci singletona
  private currentStatus: BleStatus = 'DISCONNECTED';
  private lastError: string | null = null;
  private lastPacket: GpsPacket | null = null;

  // Zbiory funkcji nasłuchujących z różnych ekranów aplikacji
  private dataListeners = new Set<(packet: GpsPacket | null) => void>();
  private statusListeners = new Set<(status: BleStatus, error: string | null) => void>();

  constructor() {
    this.manager = new BleManager();
  }

  private emitStatus(status: BleStatus, error: string | null = null): void {
    this.currentStatus = status;
    this.lastError = error;
    this.statusListeners.forEach((listener) => listener(status, error));
  }

  private emitData(packet: GpsPacket | null): void {
    this.lastPacket = packet;
    this.dataListeners.forEach((listener) => listener(packet));
  }

  // Pozwala dowolnemu ekranowi podpiąć się pod strumień GPS i status
  public subscribe(
    onData: (packet: GpsPacket | null) => void,
    onStatus: (status: BleStatus, error: string | null) => void
  ): () => void {
    this.dataListeners.add(onData);
    this.statusListeners.add(onStatus);

    // Od razu przekazujemy ekranowi aktualny stan w momencie otwarcia
    onData(this.lastPacket);
    onStatus(this.currentStatus, this.lastError);

    // Zwracamy funkcję sprzątającą (odpinającą ekran przy jego zamknięciu)
    return () => {
      this.dataListeners.delete(onData);
      this.statusListeners.delete(onStatus);
    };
  }

  private async ensurePermissions(): Promise<boolean> {
    if (Platform.OS !== 'android') return true;

    const result = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ]);

    return (
      result['android.permission.BLUETOOTH_SCAN'] === PermissionsAndroid.RESULTS.GRANTED &&
      result['android.permission.BLUETOOTH_CONNECT'] === PermissionsAndroid.RESULTS.GRANTED &&
      result['android.permission.ACCESS_FINE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED
    );
  }

  public async connect(): Promise<void> {
    const allowed = await this.ensurePermissions();
    if (!allowed) {
      this.emitStatus('DISCONNECTED', 'Brak wymaganych uprawnień Bluetooth lub Lokalizacji.');
      return;
    }

    await this.disconnect();
    this.emitStatus('SCANNING', null);

    const scanTimeout = setTimeout(() => {
      this.manager.stopDeviceScan();
      if (!this.connectedDevice) {
        this.emitStatus('DISCONNECTED', 'Nie znaleziono urządzenia TrackTimer-GPS.');
      }
    }, 15000);

    this.manager.startDeviceScan(null, null, async (scanError, device) => {
      if (scanError) {
        clearTimeout(scanTimeout);
        this.manager.stopDeviceScan();
        this.emitStatus('DISCONNECTED', scanError.message);
        return;
      }

      if (device?.name === DEVICE_NAME) {
        clearTimeout(scanTimeout);
        this.manager.stopDeviceScan();

        try {
          const connected = await device.connect();
          this.connectedDevice = connected;

          if (Platform.OS === 'android') {
            await connected.requestMTU(128);
          }

          await connected.discoverAllServicesAndCharacteristics();
          this.emitStatus('CONNECTED', null);

          this.disconnectSub = connected.onDisconnected(() => {
            this.connectedDevice = null;
            this.emitData(null);
            this.emitStatus('DISCONNECTED', 'Utracono połączenie z modułem GPS.');
          });

          this.monitorSub = connected.monitorCharacteristicForService(
            SERVICE_UUID,
            CHARACTERISTIC_UUID,
            (charError, characteristic) => {
              if (charError || !characteristic?.value) return;

              try {
                const rawJson = atob(characteristic.value);
                const packet: GpsPacket = JSON.parse(rawJson);
                this.emitData(packet);
              } catch {
                // Pomijamy niepełną ramkę
              }
            }
          );
        } catch (err: any) {
          this.connectedDevice = null;
          this.emitStatus('DISCONNECTED', err?.message ?? 'Nie udało się połączyć z płytką.');
        }
      }
    });
  }

  public async disconnect(): Promise<void> {
    this.manager.stopDeviceScan();
    this.monitorSub?.remove();
    this.disconnectSub?.remove();
    this.monitorSub = null;
    this.disconnectSub = null;

    if (this.connectedDevice) {
      try {
        await this.connectedDevice.cancelConnection();
      } catch {
        // Ignoruj błąd, jeśli urządzenie było już rozłączone
      }
      this.connectedDevice = null;
    }

    this.emitData(null);
    this.emitStatus('DISCONNECTED', null);
  }
}

export const bleGpsClient = new BleGpsClient();

// Gotowy hook do użycia w KAŻDYM ekranie aplikacji
export function useGpsData() {
  const [gpsData, setGpsData] = useState<GpsPacket | null>(null);
  const [status, setStatus] = useState<BleStatus>('DISCONNECTED');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = bleGpsClient.subscribe(
      (packet) => setGpsData(packet),
      (newStatus, newError) => {
        setStatus(newStatus);
        setError(newError);
      }
    );

    return unsubscribe;
  }, []);

  return {
    gpsData,
    status,
    error,
    isConnected: status === 'CONNECTED',
  };
}