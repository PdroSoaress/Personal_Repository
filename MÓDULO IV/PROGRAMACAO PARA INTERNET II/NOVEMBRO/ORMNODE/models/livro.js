'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Livro extends Model {
   
    static associate(models) {
      Livro.belongsTo(models.Autor, {
    foreignKey: "autorId", as: "autorRelacionado"
    });
    }
  }
  Livro.init({
    titulo: DataTypes.STRING,
    autor: DataTypes.STRING,
    isbn: DataTypes.STRING,
    autorId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Livro',
  });
  return Livro;
};