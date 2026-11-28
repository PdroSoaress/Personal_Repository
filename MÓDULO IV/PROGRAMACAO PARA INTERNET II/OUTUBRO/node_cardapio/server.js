const express = require('express');
const path = require('path');


const cardapiodeHoje =[
    {prato: 'Arroz, Feijão e Frango Grelhado', tipo: 'Almoço' },
 { prato: 'Macarrão à Bolonhesa', tipo: 'Almoço' },
 { prato: 'Salada de Frutas', tipo: 'Sobremesa' },
 { prato: 'Sanduíche Natural', tipo: 'Lanche' }

];
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => {
 res.render('index', {
 titulo: 'Página Inicial',
 mensagem: 'Hello World com EJS!'
 });
});
app.get('/cardapio', (req, res) => {
 res.render('cardapio', {
    titulo: 'Cardapio do dia',
    data: new Date().toLocaleDateString(),
    itens: cardapiodeHoje

 }
    
 );
});


app.listen(PORT, () => {
 console.log(`Servidor rodando em http://localhost:${PORT}`);
});
