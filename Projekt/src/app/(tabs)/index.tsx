import { Text, View, StyleSheet } from "react-native";
import { Link } from 'expo-router';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import ImageViewer from '@/components/image_viewer';
import Button from '@/components/button';
const PlaceholderImage = require('@/assets/images/wiciu.png');
//npx expo start --dev-client --tunnel

export default function Index() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.imageContainer}>
        <ImageViewer imgSource={PlaceholderImage} />
      </View>

      <View style={styles.footerContainer}>

        <Button theme="primary"
        label="Choose a photo" 
        onPress={() => alert('You pressed a button.')} 
        />
        <Button label="Use this photo" onPress={() => alert('You pressed a button.')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:'#4acd6d',
    alignItems: "center",
    justifyContent: "center",
  },
  imageContainer:{
    flex:1,
    paddingTop:20,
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
  },
  footerContainer: {
    flex: 1 / 3,
    alignItems: 'center',
  },
});
