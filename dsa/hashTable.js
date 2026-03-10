// Hash table combines bucket-based chaining with a simple linear probe fallback for demo purposes.
export class HashTable {
  constructor(size = 16) {
    this.buckets = Array.from({ length: size }, () => []);
    this.count = 0;
  }
  // The hash function compresses athlete identifiers into bucket indices.
  hash(key) { return [...String(key)].reduce((sum, char) => sum + char.charCodeAt(0), 0) % this.buckets.length; }
  set(key, value) {
    if (this.loadFactor() > 0.75) this.rehash();
    const index = this.hash(key);
    const bucket = this.buckets[index];
    const existing = bucket.find((entry) => entry.key === key);
    if (existing) { existing.value = value; return; }
    bucket.push({ key, value });
    this.count += 1;
  }
  get(key) {
    const index = this.hash(key);
    const bucket = this.buckets[index];
    const chained = bucket.find((entry) => entry.key === key);
    if (chained) return chained.value;
    let probe = index;
    while (probe < this.buckets.length) {
      const slot = this.buckets[probe][0];
      if (slot?.key === key) return slot.value;
      probe += 1;
    }
    return undefined;
  }
  loadFactor() { return this.count / this.buckets.length; }
  // Rehashing expands capacity when the load factor indicates rising collision pressure.
  rehash() {
    const oldEntries = this.buckets.flat();
    this.buckets = Array.from({ length: this.buckets.length * 2 }, () => []);
    this.count = 0;
    oldEntries.forEach((entry) => this.set(entry.key, entry.value));
  }
  keys() { return this.buckets.flat().map((entry) => entry.key); }
}
