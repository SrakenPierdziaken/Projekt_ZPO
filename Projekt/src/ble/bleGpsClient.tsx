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

const DEVICE_NAME = 'TrackTimer-GPS';
const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
const CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';

class BleGpsClient {
  private manager: BleManager;
  private connectedDevice: Device | null = null;
  private monitorSub: Subscription | null = null;
  private disconnectSub: Subscription | null = null;

  constructor() {
    this.manager = new BleManager();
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

  public async connect(
    onData: (packet: GpsPacket) => void,
    onStatusChange: (status: 'SCANNING' | 'CONNECTED' | 'DISCONNECTED', error?: string) => void
  ): Promise<void> {
    const allowed = await this.ensurePermissions();
    if (!allowed) {
      onStatusChange('DISCONNECTED', 'Brak wymaganych uprawnień Bluetooth lub Lokalizacji.');
      return;
    }

    await this.disconnect();
    onStatusChange('SCANNING');

    // Timeout bezpieczeństwa, jeśli płytka jest wyłączona (15 sekund)
    const scanTimeout = setTimeout(() => {
      this.manager.stopDeviceScan();
      if (!this.connectedDevice) {
        onStatusChange('DISCONNECTED', 'Nie znaleziono urządzenia TrackTimer-GPS.');
      }
    }, 15000);

    this.manager.startDeviceScan(null, null, async (scanError, device) => {
      if (scanError) {
        clearTimeout(scanTimeout);
        this.manager.stopDeviceScan();
        onStatusChange('DISCONNECTED', scanError.message);
        return;
      }

      if (device?.name === DEVICE_NAME) {
        clearTimeout(scanTimeout);
        this.manager.stopDeviceScan();

        try {
          const connected = await device.connect();
          this.connectedDevice = connected;

          // Zwiększamy limit ramki BLE na Androidzie, aby pomieścić cały JSON
          if (Platform.OS === 'android') {
            await connected.requestMTU(128);
          }

          await connected.discoverAllServicesAndCharacteristics();
          onStatusChange('CONNECTED');

          this.disconnectSub = connected.onDisconnected(() => {
            this.connectedDevice = null;
            onStatusChange('DISCONNECTED', 'Utracono połączenie z modułem GPS.');
          });

          this.monitorSub = connected.monitorCharacteristicForService(
            SERVICE_UUID,
            CHARACTERISTIC_UUID,
            (charError, characteristic) => {
              if (charError || !characteristic?.value) return;

              try {
                const rawJson = atob(characteristic.value);
                const packet: GpsPacket = JSON.parse(rawJson);
                onData(packet);
              } catch {
                // Pomijamy pojedynczą niepełną ramkę przy nawiązywaniu sesji
              }
            }
          );
        } catch (err: any) {
          this.connectedDevice = null;
          onStatusChange('DISCONNECTED', err?.message ?? 'Nie udało się połączyć z płytką.');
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
  }
}

export const bleGpsClient = new BleGpsClient();