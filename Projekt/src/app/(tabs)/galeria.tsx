import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { useGpsData } from '@/ble/bleGpsClient';
import { Tor,Punkt,Petla,Proba } from '@/classes/Classes';

function StworzTor(nazwa:string,CzyPetla:boolean): Tor {
  if(CzyPetla){
    return new Petla(nazwa);
  }else{
    return new Proba(nazwa);
  }
}

export default function Galeria() {
  const [czyEkranDodawaniaTorow, setCzyEkranDodawaniaTorow] = useState(false);
  const { gpsData, isConnected } = useGpsData();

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
            lng : {gpsData ? gpsData.lng.toFixed(6) : '---'}, lat : {gpsData ? gpsData.lat.toFixed(6) : '---'}
          </Text>
          <Text style={styles.text}>
            prędkość : {gpsData ? gpsData.spd.toFixed(1) : '---'} km/h
          </Text>

          <TouchableOpacity
            style={styles.startbutton}
            onPress={() => {
              console.log('rozpoczęto rejestracje');
            }}
          >
            <Text style={styles.btntext}>Rozpocznij rejestrację</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.endbutton}
            onPress={() => {
              console.log('zakończono rejestrację');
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
  startbutton:{
    backgroundColor:'#038714',
    color:'#ffffff',

    alignItems: 'center',
    bottom:70,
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
