import { Text, View, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import React, { useState,useEffect } from 'react';
import { useGpsData } from '@/ble/bleGpsClient';
import { Tor,Punkt } from '@/scripts/Classes';
import * as MemoryManager from '@/scripts/MemoryManager';

/*export interface Punkt{
  lat: number;
  lng: number;
  spd: number;
  ms: number;
  czy_sek: boolean;
} */

let nagrywanie: boolean = false;
let punktyDoDodania: Punkt[] = [];
let Rozdzielsektor: boolean = false;

function ZapiszTor(nazwa:string, punkty: Punkt[]): void {
  const nowyTor = new Tor(nazwa, punkty);
  MemoryManager.saveTrackToFile(nowyTor);
  console.log(`Zapisano tor: ${nowyTor.getNazwa()}`);
  console.log(nowyTor.wypisz());
  punktyDoDodania = [];
  nagrywanie = false;
  Rozdzielsektor = false;
}

export default function Galeria() {
  const [czyEkranDodawaniaTorow, setCzyEkranDodawaniaTorow] = useState(false);
  const { gpsData, isConnected } = useGpsData();
  const [nazwaToru, setNazwaToru] = useState('');
  const [nazwaToruDoUsuniecia, setNazwaToruDoUsuniecia] = useState('');
  
  useEffect(() => {
    if (nagrywanie && gpsData && isConnected) {
      

      let x : Punkt = {lat: gpsData.lat,
         lng: gpsData.lng, 
         spd: gpsData.spd, 
         ms: gpsData.ms,
         czy_sek:Rozdzielsektor };
      console.log('logger: gpsData:', x);
      punktyDoDodania.push(x);
      Rozdzielsektor = false;
    }
  }, [gpsData, nagrywanie]);


  return (
    <View style={styles.container}>
      {!czyEkranDodawaniaTorow ? (


        <View style={styles.container2}>
            <TextInput
              style={styles.input}
              placeholder="Nazwa toru"
              value={nazwaToru}
              onChangeText={setNazwaToru}
            />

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

           <TextInput
              style={styles.input}
              placeholder="Nazwa toru"
              value={nazwaToruDoUsuniecia}
              onChangeText={setNazwaToruDoUsuniecia}
            />

        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            MemoryManager.deleteTrackFile(nazwaToruDoUsuniecia+".json");
            alert('usunite tor: ' + nazwaToruDoUsuniecia);
            setNazwaToruDoUsuniecia('');
          }}
        >
          <Text style={styles.btntext}>Usuń tor</Text>
        </TouchableOpacity>
        </View>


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
              ZapiszTor(nazwaToru, punktyDoDodania);
              setNazwaToru('');
              setCzyEkranDodawaniaTorow(false);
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
    input: {
   
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    paddingHorizontal: 30,
    fontSize: 20,
    color:'#ffffff',
    position:'relative',
    width:180,
  },
    button:{
    backgroundColor:'#25292e',
    position:'relative',
    color:'#ffffff',
    padding:10,
    alignItems: 'center',
  },
    container2: {
    top:50,
    flex: 1,
    backgroundColor: '#25292e',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 0,
    flexWrap: 'wrap'
  },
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

});
