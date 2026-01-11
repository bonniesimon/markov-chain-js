import { once } from "node:events";
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

// - :START
// ; :END
class LetterHash {
  #storage = {};

  isEmpty() {
    return Object.keys(this.#storage).length === 0;
  }

  insert(current, next) {
    if (this.#storage[current] === undefined) {
      this.#storage[current] = { [next]: 1 };
      return true;
    }

    if (this.#storage[current][next] === undefined) {
      this.#storage[current][next] = 1;
    } else {
      this.#storage[current][next] = this.#storage[current][next] + 1;
    }
  }

  print() {
    console.log(this.#storage);
  }
}

const processLine = (letter_hash) => (line) => {
  line.split("").forEach((char, i) => {
    if (letter_hash.isEmpty()) {
      letter_hash.insert("-", char);
    }

    if (i + 1 >= line.length) {
      letter_hash.insert(char, ";");
      return;
    }

    letter_hash.insert(char, line[i + 1]);
  });
};

const processLineByLine = async (letter_hash) => {
  console.log("Processing file....");
  try {
    const fileReadStream = createReadStream("data/short-shakespeare.txt");
    const readline = createInterface(fileReadStream);

    readline.on("line", processLine(letter_hash));

    await once(readline, "close");
  } catch (e) {
    console.error(e);
  } finally {
    console.log("Processing complete!");
  }
};

const runMarkovSimulation = async () => {
  const letter_hash = new LetterHash();
  await processLineByLine(letter_hash);
  letter_hash.print();
};

const main = () => {
  runMarkovSimulation();
};

main();
