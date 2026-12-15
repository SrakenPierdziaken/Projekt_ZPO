import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { Tor,Punkt } from '@/scripts/Classes';
import {ensureTracksFolderExists,saveTrackToFile,listSavedTracks,loadTrackFromFile,deleteTrackFile} from '@/scripts/MemoryManager';

let x:number=1;
export default function AboutScreen() {
  return (
    <View style={styles.container}>
      <TouchableOpacity
          style={styles.button}
          onPress={() => {
            saveTrackToFile(new Tor("Testowy Tor" + String(x), [{lat: 52.2297, lng: 21.0122, spd: 50, ms: 1000, czy_sek: false}]));
            x+=1;
          }}
        >
          <Text style={styles.button}>Dodaj tor</Text>
        </TouchableOpacity>


        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            console.log(listSavedTracks());
          }}
        >
          <Text style={styles.button}>Wypisz</Text>
        </TouchableOpacity>



        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            let t :Tor = await loadTrackFromFile("Test.json");
            console.log(t.wypisz());
          }}
        >
          <Text style={styles.button}>Wczytaj</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            deleteTrackFile("Test.json");
          }}
        >
          <Text style={styles.button}>Usuń</Text>
        </TouchableOpacity>
    </View>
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
  button:{
    fontSize:30,
    margin:10,
    backgroundColor:'#eaff00',
    color:'#04ff00'
  }
});
