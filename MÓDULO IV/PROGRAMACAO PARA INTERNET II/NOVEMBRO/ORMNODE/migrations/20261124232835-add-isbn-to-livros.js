'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("Livros", "isbn", {
 type: Sequelize.STRING, allowNull: true
 });

  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("Livros", "isbn");
  }
};
