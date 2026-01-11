import { createReadStream } from "node:fs";
import { once } from "node:events";
import { createInterface } from "node:readline";
import LetterHash from "./letterHash";

export default class Markov {
  #letter_hash;

  constructor() {
    this.#letter_hash = new LetterHash();
  }

  async load() {
    await this.#processLineByLine(this.#letter_hash);
  }

  debug() {
    this.#letter_hash.print();
  }

  #processLine() {
    return (line) => {
      line.split("").forEach((char, i) => {
        if (this.#letter_hash.isEmpty()) {
          this.#letter_hash.insert("START", char);
        }

        if (i + 1 >= line.length) {
          this.#letter_hash.insert(char, "END");
          return;
        }

        this.#letter_hash.insert(char, line[i + 1]);
      });
    };
  }

  async #processLineByLine() {
    console.log("Processing file....");
    try {
      const fileReadStream = createReadStream("data/short-shakespeare.txt");
      const readline = createInterface(fileReadStream);

      readline.on("line", this.#processLine(this.#letter_hash));

      await once(readline, "close");
    } catch (e) {
      console.error(e);
    } finally {
      console.log("Processing complete!");
    }
  }
}
