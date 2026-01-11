// - :START
// ; :END
export default class CharBucket {
  #storage = {};

  isEmpty() {
    return Object.keys(this.#storage).length === 0;
  }

  get(char) {
    return this.#storage[char] ?? null;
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

  getData() {
    return this.#storage;
  }

  loadData(data) {
    this.#storage = data;
  }
}
