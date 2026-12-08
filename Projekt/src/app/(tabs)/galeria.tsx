import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { GpsPacket } from '@/ble/bleGpsClient';


export default function Galeria() {
  const [czyEkranDodawaniaTorow, setCzyEkranDodawaniaTorow] = useState(false);
  const [gpsData, setGpsData] = useState<GpsPacket | null>(null);
  return (
    
    <View style={styles.container}>


      {!czyEkranDodawaniaTorow ? (
        <TouchableOpacity style={styles.button} onPress={() =>{setCzyEkranDodawaniaTorow(true);}}>
          <Text style={styles.btntext}>Dodaj tor</Text>
        </TouchableOpacity>

      ) : (
        <View style={styles.container}>


          <Text style={styles.text}>czas z czujnika</Text>



        <TouchableOpacity style={styles.startbutton} onPress={() =>{console.log("rozpoczęto rejestracje");}}>
          <Text style={styles.btntext}>Rozpocznij rejestrację</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.endbutton} onPress={() =>{console.log("zakończono rejestrację");}}>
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
    fontSize:50,
    position:'absolute',
    top:100,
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
