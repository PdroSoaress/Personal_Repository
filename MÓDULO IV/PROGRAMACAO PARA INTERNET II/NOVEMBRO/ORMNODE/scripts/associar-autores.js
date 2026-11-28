const db = require("../models");
async function executar() {
 const autores = await db.Autor.findAll();
 for (const autor of autores) {
 await db.Livro.update(
 { autorId: autor.id },
 { where: { autor: autor.nome } }
 );
 }
 console.log("Associações atualizadas.");