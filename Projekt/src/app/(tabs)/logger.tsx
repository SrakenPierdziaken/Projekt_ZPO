import { Text, View, StyleSheet,SafeAreaView,TouchableOpacity } from 'react-native';
import React, { useState, useEffect, } from 'react';
import { Link } from 'expo-router';
import { bleGpsClient, GpsPacket } from '@/ble/bleGpsClient';

let Czyloggowac: boolean = false;


export default function logger() {
const [status, setStatus] = useState<'DISCONNECTED' | 'SCANNING' | 'CONNECTED'>('DISCONNECTED');
const [error, setError] = useState<string | null>(null);
const [gpsData, setGpsData] = useState<GpsPacket | null>(null);

  // Automatyczne rozłączenie Bluetooth przy zamknięciu ekranu
  useEffect(() => {
    return () => {
      bleGpsClient.disconnect();
    };
  }, []);



  useEffect(() => {
    if(Czyloggowac){
      console.log("logger: gpsData:", gpsData);
    }
  },[gpsData]);




  const handleConnect = () => {
      setError(null);
  
      bleGpsClient.connect(
        // 1. Callback wywoływany 10 razy na sekundę, gdy przyjdzie nowy JSON z ESP32
        (packet: GpsPacket) => {
          setGpsData(packet);
        },
        // 2. Callback wywoływany przy zmianie stanu połączenia
        (newStatus, errorMessage) => {
          setStatus(newStatus);
          if (errorMessage) {
            setError(errorMessage);
          }
        }
      );
  };
  const handleDisconnect = async () => {
      await bleGpsClient.disconnect();
      setStatus('DISCONNECTED');
      setGpsData(null);
  };


  return (
    <SafeAreaView style={styles.container}>
    <View style={styles.container}>
      <Text style={styles.text}>logger</Text>
      <Text style={styles.text}>Status: {status}</Text>
      {error && <Text style={styles.text}>Błąd: {error}</Text>}
    </View>

    
    {status === 'DISCONNECTED' ? (
        <TouchableOpacity style={styles.connectBtn} onPress={handleConnect}>
          <Text style={styles.btnText}>Połącz z TrackTimer-GPS</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.disconnectBtn} onPress={handleDisconnect}>
          <Text style={styles.btnText}>
            {status === 'SCANNING' ? 'Anuluj skanowanie' : 'Rozłącz'}
          </Text>
        </TouchableOpacity>
      )}


      {!Czyloggowac ? (
        <TouchableOpacity style={styles.connectBtn} onPress={() => Czyloggowac = true}>
          <Text style={styles.btnText}>Rozpocznij loggowanie</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.disconnectBtn} onPress={() => Czyloggowac = false}>
          <Text style={styles.btnText}>
            Anuluj loggowanie
          </Text>
        </TouchableOpacity>
      )}


      <View style={styles.dataCard}>
        <Text style={styles.cardHeader}>DANE Z MODUŁU BN-880 (10 Hz)</Text>

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Prędkość:</Text>
          <Text style={styles.dataValue}>
            {gpsData ? `${gpsData.spd.toFixed(1)} km/h` : '---'}
          </Text>
        </View>

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Szerokość (Lat):</Text>
          <Text style={styles.dataValue}>
            {gpsData ? gpsData.lat.toFixed(6) : '---'}
          </Text>
        </View>

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Długość (Lng):</Text>
          <Text style={styles.dataValue}>
            {gpsData ? gpsData.lng.toFixed(6) : '---'}
          </Text>
        </View>

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Kierunek (Heading):</Text>
          <Text style={styles.dataValue}>
            {gpsData ? `${gpsData.hdg.toFixed(1)}°` : '---'}
          </Text>
        </View>

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Satelity (SAT):</Text>
          <Text style={styles.dataValue}>{gpsData ? gpsData.sat : '---'}</Text>
        </View>

        <View style={styles.dataRow}>
          <Text style={styles.dataLabel}>Zegar ESP32 (ms):</Text>
          <Text style={styles.dataValue}>{gpsData ? `${gpsData.ms} ms` : '---'}</Text>
        </View>
      </View>
      </SafeAreaView>
  );


}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#25292e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#fff',
  },
  connectBtn:{
    fontSize:30,
    backgroundColor:'#15ff00',
    color:'#000200',
    alignItems: 'center'
  },
  disconnectBtn:{
    fontSize:30,
    backgroundColor:'#ff0000',
    color:'#000500',
    alignItems: 'center'
  },btnText:{
    fontSize:20,
    color:'#000200',
  },

  dataRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  dataLabel: { color: '#94A3B8', fontSize: 15 },
  dataValue: { color: '#F8FAFC', fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },

  dataCard: { backgroundColor: '#151C2C', padding: 16, borderRadius: 12 },
  cardHeader: { color: '#64748B', fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 12 },
  
});

