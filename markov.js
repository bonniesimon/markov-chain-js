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

  debug(char) {
    if (char) return this.#letter_hash.get(char);

    this.#letter_hash.print();
  }

  async run(step = 100) {
    let current = "START";

    for (let i = 0; i < step; i++) {
      if (current == "END") return;

      current = this.#findNextChar(current);
      await Bun.write(Bun.stdout, current);
    }
  }

  #findNextChar(current) {
    const hashOfCurrent = this.#letter_hash.get(current);

    if (hashOfCurrent === null) return null;

    const entries = Object.entries(hashOfCurrent);
    const sortedEntriesByFreq = entries.toSorted((a, b) => a[0] - b[0]);

    const maxIndex = Math.min(3, sortedEntriesByFreq.length);
    const randomNumber = this.#getRandomInt(0, maxIndex);

    return sortedEntriesByFreq[randomNumber][0];
  }

  // maximum is exclusive
  // minimum is inclusive
  #getRandomInt(min, max) {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);

    return Math.floor(Math.random() * (maxFloored - minCeiled) + minCeiled);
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
