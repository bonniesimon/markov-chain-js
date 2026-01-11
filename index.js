import Markov from "./markov";

const runMarkovSimulation = async () => {
  const markov = new Markov();

  await markov.load();
  markov.debug();
};

const main = () => {
  runMarkovSimulation();
};

main();
