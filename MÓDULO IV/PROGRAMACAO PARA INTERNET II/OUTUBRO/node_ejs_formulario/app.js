const express = require("express");
const path = require('path')
const app = express();
const PORTA = 3000;

app.listen(PORTA, ()=>{
    console.log(`rodando na porta http://localhost:${PORTA}`);
});

app.set('view engine', 'ejs');

app.set('views', path.join(__dirname, 'views'))

app.use(express.static(path.join(__dirname, 'public')));

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res)=>{
    res.render('index', {
        titulo: 'Premeira página'
    });
});

app.get('/cadastro', (req, res)=>{
    res.render('cadastro', {
        titulo: 'Cadastro'
    });
});

app.post('/cadastro', (req, res)=>{
    const nome = (req.body.nome || '').trim();
    const curso = (req.body.curso || '').trim();
});


if (!nome || !curso) {
 return res.status(400).render('resultado', {
 titulo: 'Dados incompletos',
 mensagem: 'Informe nome e curso.'
 });
}
if (!nome || !curso) {
 return res.status(400).render('resultado', {
 titulo: 'Dados incompletos',
 mensagem: 'Informe nome e curso.'
 });
}
