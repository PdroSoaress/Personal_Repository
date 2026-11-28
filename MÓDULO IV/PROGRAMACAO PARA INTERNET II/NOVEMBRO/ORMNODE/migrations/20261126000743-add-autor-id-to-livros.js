"use strict";
module.exports = {
 async up(queryInterface, Sequelize) {
 await queryInterface.addColumn("Livros", "autorId", {
 type: Sequelize.INTEGER, allowNull: true,
 references: { model: "Autores", key: "id" },
 onUpdate: "CASCADE", onDelete: "SET NULL"
 });
 },
 async down(queryInterface) {
 await queryInterface.removeColumn("Livros", "autorId");
 }
};
