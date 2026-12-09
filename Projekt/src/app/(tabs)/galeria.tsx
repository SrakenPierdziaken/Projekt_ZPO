import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useState,useEffect } from 'react';
import { useGpsData } from '@/ble/bleGpsClient';
import { Tor,Punkt } from '@/scripts/Classes';
import * as MemoryManager from '@/scripts/MemoryManager';


let nagrywanie: boolean = false;
let punktyDoDodania: Punkt[] = [];
let Rozdzielsektor: boolean = false;

function StworzTor(nazwa:string, punkty: Punkt[]): Tor {
  return new Tor(nazwa, punkty);
}

export default function Galeria() {
  const [czyEkranDodawaniaTorow, setCzyEkranDodawaniaTorow] = useState(false);
  const { gpsData, isConnected } = useGpsData();


  useEffect(() => {
    if (nagrywanie && gpsData && isConnected) {
      console.log('logger: gpsData:', gpsData);

      let x : Punkt = {lat: gpsData.lat,
         lng: gpsData.lng, 
         spd: gpsData.spd, 
         ms: gpsData.ms,
         czy_sek:Rozdzielsektor };

      punktyDoDodania.push(x);
      Rozdzielsektor = false;
    }
  }, [gpsData, nagrywanie]);


  return (
    <View style={styles.container}>
      {!czyEkranDodawaniaTorow ? (
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            if (isConnected) {
              setCzyEkranDodawaniaTorow(true);
            } else {
              alert('Nie połączono z czujnikiem GPS. Proszę połączyć się z czujnikiem przed dodaniem toru.');
            }
          }}
        >
          <Text style={styles.btntext}>Dodaj tor</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.container}>
          <Text style={styles.text}>
            lng : {gpsData ? gpsData.lng.toFixed(6) : '---'}
          </Text>
          <Text style={styles.text}>
             lat : {gpsData ? gpsData.lat.toFixed(6) : '---'}
          </Text>
          <Text style={styles.text}>
            prędkość : {gpsData ? gpsData.spd.toFixed(1) : '---'} km/h
          </Text>



          <TouchableOpacity
            style={styles.startbutton}
            onPress={() => {
              nagrywanie = true;
              console.log('rozpoczęto rejestrację');
            }}
          >
            <Text style={styles.btntext}>Rozpocznij rejestrację</Text>
          </TouchableOpacity>


          <TouchableOpacity
            style={styles.divbutton}
            onPress={() => {
              Rozdzielsektor = true;
              console.log('dodano sektor');
            }}
          >
            <Text style={styles.btntext}>Dodaj sektor</Text>
          </TouchableOpacity>



          <TouchableOpacity
            style={styles.endbutton}
            onPress={() => {
              console.log('zakończono rejestrację');
              nagrywanie = false;
            }}
          >
            <Text style={styles.btntext}>Zakończ rejestrację</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  text:{
    color:'#ffffff',
    fontSize:30,
    top:-220,
  },
  endbutton:{
    backgroundColor:'#710202',
    color:'#ffffff',

    alignItems: 'center',
    bottom:10,
    position:'absolute'
  },
  divbutton:{
    backgroundColor:'#023871',
    color:'#ffffff',

    alignItems: 'center',
    bottom:70,
    position:'absolute'
  },
  startbutton:{
    backgroundColor:'#038714',
    color:'#ffffff',

    alignItems: 'center',
    bottom:130,
    position:'absolute'
  },
  container: {
    flex: 1,
    backgroundColor: '#25292e',
    justifyContent: 'center',
    alignItems: 'center',
    
  },
  btntext: {
    color: '#fff',
    fontSize:20,
    padding:10,
    borderWidth:2,
    borderColor:'#c3c3c3',
  },
  button:{
    backgroundColor:'#25292e',
    
    color:'#ffffff',
    padding:20,
    alignItems: 'center',
    position:'absolute',
    top:40,
    
  }
});
