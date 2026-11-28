'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
await queryInterface.bulkInsert("Autores", [
 { nome: "Ana Lima", email: "ana@exemplo.com",
 createdAt: new Date(), updatedAt: new Date() },
 { nome: "Bruno Reis", email: "bruno@exemplo.com",
 createdAt: new Date(), updatedAt: new Date() }
]);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Autores", {
   email: ["ana@exemplo.com", "bruno@exemplo.com"]
   });
  }
};
