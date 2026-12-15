import { Text, View, StyleSheet, TouchableOpacity, TextInput, FlatList } from 'react-native';
import React, { useState,useEffect, useCallback } from 'react';
import { useGpsData } from '@/ble/bleGpsClient';
import { Tor,Punkt } from '@/scripts/Classes';
import * as MemoryManager from '@/scripts/MemoryManager';
import { useFocusEffect } from 'expo-router';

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


  const [tory, setTory] = useState<Tor[]>([]);
  
  
    const odswiezTory = useCallback(async () => {
  const wczytane = await MemoryManager.loadAllTracks();
  setTory(wczytane);
}, []);

useFocusEffect(
  useCallback(() => {
    odswiezTory();
  }, [odswiezTory])
);
  
    
    const formatujCzas = (ms: number): string => {
      if (ms >= Number.MAX_SAFE_INTEGER) return '--:--';
      return `${(ms / 1000).toFixed(2)} s`;
    };
  
    
    const renderWiersz = ({ item, index }: { item: Tor; index: number }) => (
    <View style={[styles.wiersz, index % 2 === 1 && styles.wierszParzysty]}>
      <View style={styles.colNazwa}>
        <Text style={styles.komorka} numberOfLines={1}>
          {item.getNazwa()}
        </Text>
      </View>
      <View style={styles.colSektory}>
        <Text style={[styles.komorka, { textAlign: 'center' }]} numberOfLines={1}>
          {item.getIloscSektorow()}
        </Text>
      </View>
      <View style={styles.colCzas}>
        <Text style={[styles.komorka, { textAlign: 'right' }]} numberOfLines={1}>
          {formatujCzas(item.getBestTime())}
        </Text>
      </View>
    </View>
    );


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
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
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
      </View>
            
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
           <TextInput
              style={styles.input}
              placeholder="Nazwa toru"
              value={nazwaToruDoUsuniecia}
              onChangeText={setNazwaToruDoUsuniecia}
            />

        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            await MemoryManager.deleteTrackFile(nazwaToruDoUsuniecia+".json");
            await odswiezTory();
            alert('usunite tor: ' + nazwaToruDoUsuniecia);
            setNazwaToruDoUsuniecia('');
          }}
        >
          <Text style={styles.btntext}>Usuń tor</Text>
        </TouchableOpacity>
      </View>
         
    <View style={styles.containerTabeli}>
      
      

      
     
    </View>
     <FlatList
        data={tory}
        keyExtractor={(item, index) => `${item.getNazwa()}_${index}`}
        renderItem={renderWiersz}
        ListEmptyComponent={
          <Text style={styles.pustyTekst}>Brak zapisanych torów</Text>
        }

        ListHeaderComponent={
      <View style={styles.naglowek}>
        <View style={styles.colNazwa}>
          <Text style={styles.naglowekTekst} numberOfLines={1}>Nazwa toru</Text>
        </View>
        <View style={styles.colSektory}>
          <Text style={[styles.naglowekTekst, { textAlign: 'center' }]} numberOfLines={1}>Sektory</Text>
        </View>
        <View style={styles.colCzas}>
          <Text style={[styles.naglowekTekst, { textAlign: 'right' }]} numberOfLines={1}>Rekord</Text>
        </View>
      </View>
    }
   
      />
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
            onPress={async () => {
              console.log('zakończono rejestrację');
              ZapiszTor(nazwaToru, punktyDoDodania);
              setNazwaToru('');
              setCzyEkranDodawaniaTorow(false);
              await odswiezTory();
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
  flex: 1
  },
    button:{
    backgroundColor:'#25292e',
    position:'relative',
    color:'#ffffff',
    padding:10,
    alignItems: 'center',
  },
    container2: {
    
    flex: 1,
    flexDirection: 'column',
    alignSelf: 'stretch',
    backgroundColor: '#25292e',
    paddingTop: 50,
    paddingHorizontal: 16,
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
    width: '100%',
    paddingTop: 20,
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
//style gemini
containerTabeli: {
    flex: 1,
    alignSelf: 'stretch',
    marginTop: 12,
    backgroundColor: '#25292e',
  },
naglowek: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 44,
    backgroundColor: '#1a1d21',
    paddingHorizontal: 12,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  naglowekTekst: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  wiersz: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333840',
  },
  wierszParzysty: {
    backgroundColor: '#2c3137',
  },
  komorka: {
    color: '#ffffff',
    fontSize: 15,
  },
  // Wspólne proporcje kolumn dla nagłówka i wierszy:
  colNazwa: {
    flex: 2,
    paddingRight: 8,
  },
  colSektory: {
    flex: 1.1,
  },
  colCzas: {
    flex: 1.2,
  },
  pustyTekst: {
    color: '#888',
    textAlign: 'center',
    marginTop: 24,
    fontSize: 16,
  },

  
});
