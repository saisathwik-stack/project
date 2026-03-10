// Array-backed list ADT used as the baseline sequential collection.
class ListADT {
  constructor() { this.items = []; }
  add(item) { this.items.push(item); }
  remove(item) { this.items = this.items.filter((entry) => entry !== item); }
  toArray() { return [...this.items]; }
  size() { return this.items.length; }
}

class SinglyNode {
  constructor(value) { this.value = value; this.next = null; }
}

// Singly linked list stores time-series samples with one directional traversal.
export class SinglyLinkedList {
  constructor() { this.head = null; }
  append(value) {
    const node = new SinglyNode(value);
    if (!this.head) { this.head = node; return; }
    let current = this.head;
    while (current.next) current = current.next;
    current.next = node;
  }
  toArray() {
    const values = [];
    let current = this.head;
    while (current) { values.push(current.value); current = current.next; }
    return values;
  }
}

class DoublyNode {
  constructor(value) { this.value = value; this.prev = null; this.next = null; }
}

// Doubly linked list supports forward/backward linkage between adjacent samples.
export class DoublyLinkedList {
  constructor() { this.head = null; this.tail = null; }
  append(value) {
    const node = new DoublyNode(value);
    if (!this.head) { this.head = node; this.tail = node; return; }
    node.prev = this.tail;
    this.tail.next = node;
    this.tail = node;
  }
  toArrayForward() {
    const values = [];
    let current = this.head;
    while (current) { values.push(current.value); current = current.next; }
    return values;
  }
}

// Circular linked list models cyclic or repeating sensor streams.
export class CircularLinkedList {
  constructor() { this.head = null; }
  append(value) {
    const node = new SinglyNode(value);
    if (!this.head) { this.head = node; node.next = this.head; return; }
    let current = this.head;
    while (current.next !== this.head) current = current.next;
    current.next = node;
    node.next = this.head;
  }
  toArray(limit = 10) {
    if (!this.head) return [];
    const values = [];
    let current = this.head;
    let counter = 0;
    do { values.push(current.value); current = current.next; counter += 1; } while (current !== this.head && counter < limit);
    return values;
  }
}

export { ListADT };
