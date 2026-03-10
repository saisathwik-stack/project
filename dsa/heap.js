// Max binary heap ranks the highest-output or highest-risk sessions first.
export class BinaryHeap {
  constructor() { this.items = []; }
  insert(node) { this.items.push(node); this.bubbleUp(this.items.length - 1); }
  // Bubble-up restores heap order after insertion.
  bubbleUp(index) {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.items[parentIndex].key >= this.items[index].key) break;
      [this.items[parentIndex], this.items[index]] = [this.items[index], this.items[parentIndex]];
      index = parentIndex;
    }
  }
  extractMax() {
    if (this.items.length === 0) return null;
    const max = this.items[0];
    const end = this.items.pop();
    if (this.items.length > 0 && end) { this.items[0] = end; this.sinkDown(0); }
    return max;
  }
  // Sink-down restores heap order after removing the current maximum.
  sinkDown(index) {
    const length = this.items.length;
    while (true) {
      let largest = index;
      const left = index * 2 + 1;
      const right = index * 2 + 2;
      if (left < length && this.items[left].key > this.items[largest].key) largest = left;
      if (right < length && this.items[right].key > this.items[largest].key) largest = right;
      if (largest === index) break;
      [this.items[index], this.items[largest]] = [this.items[largest], this.items[index]];
      index = largest;
    }
  }
  toSortedArray() {
    const clone = new BinaryHeap();
    clone.items = this.items.map((item) => ({ ...item }));
    const results = [];
    while (clone.items.length > 0) results.push(clone.extractMax());
    return results;
  }
}
