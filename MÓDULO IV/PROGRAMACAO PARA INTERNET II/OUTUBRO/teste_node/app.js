const express = require('express');
const app = express();

app.use(express.static('public'));

app.get('/', (req, res) => {
 res.send('Hello World com Express!');
});

app.get('/jason', (req, res) => {
 res.json([{nome: 'Maria'}, {nome:'Joao'}]);
});

app.get('/aluno', (req, res) => {
 res.send('Hello World com Aluno!');
});

app.get('/sobre', (req, res) => {
 res.send('Hello World com Pagina Sobre!');
});

app.listen(3000, () => {
 console.log('Servidor Express em http://localhost:3000');
});