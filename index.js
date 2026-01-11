// implement the method that takes in a line and then starts to construct the hash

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

const processLine = (line, letter_hash) => {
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

const main = () => {
  const letter_hash = new LetterHash();
  const line =
    "How do I display the content of a JavaScript object in a string format like when we alert a variable?";

  processLine(line, letter_hash);

  letter_hash.print();
};

main();
