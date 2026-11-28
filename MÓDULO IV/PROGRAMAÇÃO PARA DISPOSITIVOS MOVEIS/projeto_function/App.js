import { StyleSheet, Text, View, Image, ScrollView } from 'react-native';


export default function App() {
  const nome = "Pedro";
  const idade = 19;
  function mensagem(){
    return `Olá ${nome}`;
  };
  function damn(){
    return `Tenho ${idade} anos`;
  };
  return (
    <View style={styles.container}>
      <Text>
        {mensagem()} {damn( )}
      </Text>   
     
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
