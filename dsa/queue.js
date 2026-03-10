// Queue ADT models FIFO processing such as sensor ingestion pipelines.
export class Queue {
  constructor() { this.items = []; }
  enqueue(item) { this.items.push(item); }
  dequeue() { return this.items.shift(); }
  toArray() { return [...this.items]; }
}

// Circular queue maintains a fixed-size rolling buffer for continuous streams.
export class CircularQueue {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = new Array(capacity).fill(null);
    this.head = 0;
    this.tail = 0;
    this.length = 0;
  }
  enqueue(item) {
    this.items[this.tail] = item;
    this.tail = (this.tail + 1) % this.capacity;
    if (this.length < this.capacity) this.length += 1; else this.head = (this.head + 1) % this.capacity;
  }
  dequeue() {
    if (this.length === 0) return null;
    const item = this.items[this.head];
    this.items[this.head] = null;
    this.head = (this.head + 1) % this.capacity;
    this.length -= 1;
    return item;
  }
  toArray() { return Array.from({ length: this.length }, (_, index) => this.items[(this.head + index) % this.capacity]); }
}
