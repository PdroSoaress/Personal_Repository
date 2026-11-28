const nome = 'Pedro';
let idade = 19;
let ativo = true;
let naoDefinido; // undefined
let nulo = null; // null
console.log(`Nome: ${nome}, tipo da variavel: ${typeof nome}`);
console.log(`idade: ${idade}, tipo da variavel: ${typeof idade}`);
console.log(`ativo: ${ativo}, tipo da variavel : ${typeof ativo}`);
console.log(`naoDefinido: ${naoDefinido}, tipo da variavel : ${typeof naoDefinido}`);
console.log(`nulo: ${nulo}, tipo da variavel : ${typeof nulo}`);

let cassaco = 10;   
let prea = "10";
let damn = cassaco * prea;
console.log(damn);
cassaco === prea ? console.log("damn") : console.log("ui");