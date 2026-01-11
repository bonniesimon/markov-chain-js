import { createReadStream } from "node:fs";
import { once } from "node:events";
import { createInterface } from "node:readline";
import CharBucket from "./charBucket";

export default class Markov {
  #FILE = "data/shakespeare.txt";
  charBucket;

  constructor() {
    this.charBucket = new CharBucket();
  }

  async load() {
    await this.#processLineByLine(this.charBucket);
  }

  debug(char) {
    if (char) return this.charBucket.get(char);

    this.charBucket.print();
  }

  async run(step = 100) {
    let current = "START";

    for (let i = 0; i < step; i++) {
      if (current == "END") return;

      current = this.#findNextChar(current);
      await this.#sleep();
      await Bun.write(Bun.stdout, current);
    }
  }

  #sleep() {
    return new Promise((resolve) => {
      setTimeout(() => resolve(), 50);
    });
  }

  #findNextChar(current) {
    const hashOfCurrent = this.charBucket.get(current);

    if (hashOfCurrent === null) return null;

    const entries = Object.entries(hashOfCurrent);
    const sortedEntriesByFreq = entries.toSorted((a, b) => b[1] - a[1]);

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
        if (this.charBucket.isEmpty()) {
          this.charBucket.insert("START", char);
        }

        if (i + 1 >= line.length) {
          this.charBucket.insert(char, "END");
          return;
        }

        this.charBucket.insert(char, line[i + 1]);
      });
    };
  }

  async #processLineByLine() {
    console.log("Processing file....");
    try {
      const fileReadStream = createReadStream(this.#FILE);
      const readline = createInterface(fileReadStream);

      readline.on("line", this.#processLine(this.charBucket));

      await once(readline, "close");
    } catch (e) {
      console.error(e);
    } finally {
      console.log("Processing complete!");
    }
  }
}
