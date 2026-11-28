import { StyleSheet, Text, View, Image, ScrollView } from 'react-native';


export default function App() {
  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <Text style={styles.texto}>Tecnologia em ADS</Text>
      
      </View>

      <ScrollView contentContainerStyle={styles.conteudo}>
        <Image source={require('./assets/ads.png')} style={styles.Imagemm}></Image>
        <Text style={styles.texto}>Cards</Text>
        <View style={styles.espacocards}>
           
          <View style={styles.Card}>
              <Text>Megafone</Text>
              <Text>O megafone é um dispositivo usado para amplificar a voz e transmitir mensagens a longas distâncias.</Text>
              <Image source={{uri:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOuBiJ86EDkh6aa4XBTGDF8jcSLL-nDjHhq_13axwMTg&s=10'}} style={styles.Imagemm}></Image>
           </View>
          <View style={styles.Card}>
              <Text>JavaScript</Text>
              <Text>JavaScript é uma linguagem de programação usada para criar páginas web interativas e aplicações modernas.</Text>
              <Image source={{uri:'https://upload.wikimedia.org/wikipedia/commons/6/6a/JavaScript-logo.png'}} style={styles.Imagemm}></Image>
           </View>
            <View style={styles.Card}>
              <Text>SQL</Text>
              <Text>SQL é uma linguagem usada para consultar, inserir, atualizar e gerenciar dados em bancos de dados relacionais.</Text>
              <Image source={{uri:'https://cdn-icons-png.flaticon.com/512/4492/4492311.png'}} style={styles.Imagemm}></Image>
            </View>
           <View style={styles.Card}>
              <Text>React Native</Text>
              <Text>React Native é uma tecnologia que permite criar aplicativos móveis para Android e iOS usando JavaScript e React.</Text>
              <Image source={{uri:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgp-WmOUNW-veVzHnpBNE5rJjfgkJo7RfedmjkjhWZMQ&s=10'}} style={styles.Imagemm}></Image>
           </View>
        </View>
        
      </ScrollView>

      <View style={styles.rodape}>
        <Text style={styles.texto}>Pedro Lucas da Silva Soares</Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgb(251, 251, 248)',
  },
  cabecalho: {
    alignItems:'center',
    backgroundColor: 'rgb(255, 255, 0)',
    paddingVertical: 10,
  },
  conteudo: {
    alignItems:'center',
    backgroundColor: 'rgb(255, 255, 255)',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  rodape: {
    alignItems:'center',
    backgroundColor: 'rgb(126, 126, 126)',
    paddingVertical: 10,
  },
  texto:{
    fontSize:20,
    fontWeight:'800',
  },
  Imagemm:{
    width:100,
    height:100,
  },
  Card:{
    backgroundColor:'lightgray',
    width: '100%',
    maxWidth: 340,
    minHeight: 300,
    marginVertical: 10,
    padding: 12,
    justifyContent:'center',
    alignItems:'center',
    gap: 10,
  },
  espacocards:{
    flexDirection:'row'
    ,flexWrap:'wrap',
    justifyContent:'center',
    width:'100%',
  }
});
