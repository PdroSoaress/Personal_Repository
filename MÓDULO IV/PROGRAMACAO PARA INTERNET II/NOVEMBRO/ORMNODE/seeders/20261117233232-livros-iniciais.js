'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
 await queryInterface.bulkInsert("Livros", [
 { titulo: "Algoritmos", autor: "Ana Lima",
 createdAt: new Date(), updatedAt: new Date() },
 { titulo: "Banco de Dados", autor: "Bruno Reis",
 createdAt: new Date(), updatedAt: new Date() }
 ]);
},

  async down (queryInterface, Sequelize) {
  await queryInterface.bulkDelete("Livros", {
  titulo: { [Sequelize.Op.in]: [
  "Algoritmos", "Banco de Dados"
  ] }
  });
    }
};
