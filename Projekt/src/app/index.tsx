import { Text, View, StyleSheet } from "react-native";
import { Link } from 'expo-router';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.styl2}>test1</Text>
      <Text style={styles.text}>test</Text>

      <Link href="/about" style={styles.button}>
        przycisk
      </Link>

    </View>
    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:'#4acd6d',
    alignItems: "center",
    justifyContent: "center",
  },
  text:{

    backgroundColor:'#006eff',
    color:'#000000'
  },
  styl2:{
      backgroundColor:'#ff0606',
    color:'#04ff00'
  },
  button:{
    fontSize:30,
    backgroundColor:'#eaff00',
    color:'#04ff00'
  }
});
