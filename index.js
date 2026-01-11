import Markov from "./markov";

const runMarkovSimulation = async () => {
  const markov = new Markov();

  await markov.load();
  // markov.debug();
  markov.run(1000);
};

const main = () => {
  runMarkovSimulation();
};

main();
