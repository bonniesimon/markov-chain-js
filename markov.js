import { createReadStream } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { once } from "node:events";
import { createInterface } from "node:readline";
import CharBucket from "./charBucket";

export default class Markov {
  #FILE = "data/shakespeare.txt";
  #JSON_CACHE = "data/shakespeare.json";
  charBucket;

  constructor() {
    this.charBucket = new CharBucket();
  }

  async load() {
    const cacheExists = await this.#isCachePresent();

    if (!cacheExists) {
      await this.#processLineByLine(this.charBucket);
    }
  }

  async run(step = 100) {
    let current = this.#getRandomInt(0, Object.keys(this.charBucket).length);

    for (let i = 0; i < step; i++) {
      if (current == "END") return;

      current = this.#findNextChar(current);
      await this.#sleep();
      await Bun.write(Bun.stdout, current);
    }
  }

  debug(char) {
    if (char) return this.charBucket.get(char);

    this.charBucket.print();
  }

  #sleep() {
    return new Promise((resolve) => {
      setTimeout(() => resolve(), 50);
    });
  }

  async #isCachePresent() {
    try {
      const jsonData = await readFile(this.#JSON_CACHE, "utf-8");
      const data = JSON.parse(jsonData);
      this.charBucket.loadData(data);
      console.info("Loaded from cache: data/shakespeare.json");
      return true;
    } catch (e) {
      console.error("Cache not found, processing text file...");
      return false;
    }
  }

  #findNextChar(current) {
    const hashOfCurrent = this.charBucket.get(current);

    if (hashOfCurrent === null) return null;

    const entries = Object.entries(hashOfCurrent);
    const total = this.#getTotal(entries);
    const randomNumber = this.#getRandomInt(0, total);

    for (let running = 0, i = 0; i < entries.length; i++) {
      const entry = entries[i];
      running = running + entry[1];

      if (randomNumber < running) {
        return entry[0];
      }
    }
  }

  #getTotal(bucket) {
    return bucket.reduce((total, current) => current[1] + total, 0);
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
    console.info("Processing file....");
    try {
      const fileReadStream = createReadStream(this.#FILE);
      const readline = createInterface(fileReadStream);

      readline.on("line", this.#processLine(this.charBucket));

      await once(readline, "close");

      const charBucketData = this.charBucket.getData();
      const jsonData = JSON.stringify(charBucketData, null, 2);
      console.info("writing cache file");
      await writeFile("data/shakespeare.json", jsonData, "utf-8");
    } catch (e) {
      console.error(e);
    } finally {
      console.info("Processing complete!");
    }
  }
}
