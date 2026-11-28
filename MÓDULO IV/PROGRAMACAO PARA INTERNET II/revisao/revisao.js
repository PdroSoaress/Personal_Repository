let cliente = `Pedro Lucas`

const pi = 3.14

console.log (`Meu nome é ${cliente} e o valor de pi é ${pi}.`);

const nums = [1,3,4,6,9];

const dobro = nums.map(n => n*2);

console.log(nums)

console.log(dobro)

pi > 3 ? console.log("Maior"):console.log("Menor"); 

function quadrado(a){
    return a**2
}

let resultado = quadrado(4)

console.log(resultado)

const cubo2 = function(s){
    return s**3;
}
let resultado2 = cubo2(3)

console.log(resultado2);

const quadrado2 = (a) => a**2;

let resultado3 = quadrado2(3);

console.log(resultado3);

const array = [18, 20, 21, 23, 24, 26]

const cassaco = array.filter(n => n%2 == 0).map(i => i*2);

console.log(cassaco);