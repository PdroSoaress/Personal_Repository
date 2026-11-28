const express = require('express');
const path = require('path');
const sequelize = require('./models/database');
const Livro = require('./models/Livro');
const app = express();
const PORTA = 3000;


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
 res.render('inicio', { titulo: 'Biblioteca da turma' });
});


app.get('/livros/novo', (req, res) => {
 res.render('formulario', { titulo: 'Cadastrar livro', erro: null });
});


app.post('/livros', async (req, res) => {
 const titulo = (req.body.titulo || '').trim();
 const autor = (req.body.autor || '').trim();
 if (!titulo || !autor) {
 return res.status(400).render('formulario', {
 titulo: 'Cadastrar livro',
 erro: 'Preencha o título e o autor.'
 });
 }
 try {
 await Livro.create({ titulo, autor });
 res.redirect('/livros');
 } catch (erro) {
 console.error(erro);
 res.status(500).send('Não foi possível salvar o livro.');
 }
});


app.get('/livros', async (req, res) => {
 try {
 const livros = await Livro.findAll({ order: [['id', 'ASC']] });
 res.render('lista', { titulo: 'Livros cadastrados', livros });
 } catch (erro) {
 console.error(erro);
 res.status(500).send('Não foi possível consultar os livros.');
 }
});

app.get('/livros/:id/editar', async (req, res) => {
 const id = Number(req.params.id);
 if (!Number.isSafeInteger(id) || id <= 0) {
 return res.status(400).send('Identificador inválido.');
 }
 try {
 const livro = await Livro.findByPk(id);
 if (!livro) return res.status(404).send('Livro não encontrado.');
 res.render('editar', { titulo: 'Editar livro', livro, erro: null });
 } catch (erro) {
 console.error(erro);
 res.status(500).send('Erro ao consultar o livro.');
 }
});

async function iniciarServidor() {
 try {
 await sequelize.authenticate();
 console.log('Conexão com SQLite estabelecida.');
 await sequelize.sync();
 console.log('Tabelas sincronizadas.');
 app.listen(PORTA, () => {
 console.log(`Acesse http://localhost:${PORTA}`);
 });
 } catch (erro) {
 console.error('Erro ao iniciar o sistema:', erro);
 }
}
iniciarServidor();