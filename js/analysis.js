// Wrap algorithm execution so the UI can compare observed timing alongside Big O expectations.
const measureExecution = (callback) => {
  const started = performance.now();
  const result = callback();
  const duration = performance.now() - started;
  return { result, duration };
};

// Linear search scans every record until the dataset is exhausted.
export const linearSearch = (records, field, value) => {
  let comparisons = 0;
  const matches = [];
  records.forEach((record) => {
    comparisons += 1;
    if (String(record[field]).toLowerCase() === String(value).toLowerCase()) {
      matches.push(record);
    }
  });
  return { matches, comparisons, complexity: "O(n)" };
};

// Binary search operates on a sorted copy and repeatedly halves the remaining range.
export const binarySearch = (records, field, value) => {
  const sorted = [...records].sort((left, right) => String(left[field]).localeCompare(String(right[field])));
  let comparisons = 0;
  let low = 0;
  let high = sorted.length - 1;
  let foundIndex = -1;
  while (low <= high) {
    comparisons += 1;
    const mid = Math.floor((low + high) / 2);
    const current = String(sorted[mid][field]).toLowerCase();
    const target = String(value).toLowerCase();
    if (current === target) { foundIndex = mid; break; }
    if (current < target) { low = mid + 1; } else { high = mid - 1; }
  }
  if (foundIndex === -1) { return { matches: [], comparisons, complexity: "O(log n)" }; }
  const matches = [sorted[foundIndex]];
  let left = foundIndex - 1;
  let right = foundIndex + 1;
  while (left >= 0 && String(sorted[left][field]).toLowerCase() === String(value).toLowerCase()) { matches.push(sorted[left]); left -= 1; }
  while (right < sorted.length && String(sorted[right][field]).toLowerCase() === String(value).toLowerCase()) { matches.push(sorted[right]); right += 1; }
  return { matches, comparisons, complexity: "O(log n)" };
};

const valueForField = (record, field) => {
  if (field === "timestamp") return new Date(record.timestamp).getTime();
  if (field === "sessionDuration") return record.sessionDuration || 0;
  return Number(record[field]);
};

const snapshot = (items) => items.map((item) => ({ ...item }));

// Bubble sort swaps adjacent out-of-order values and emits snapshots for animation.
export const bubbleSort = (records, field) => {
  const data = snapshot(records);
  const frames = [snapshot(data)];
  for (let outer = 0; outer < data.length - 1; outer += 1) {
    for (let inner = 0; inner < data.length - outer - 1; inner += 1) {
      if (valueForField(data[inner], field) > valueForField(data[inner + 1], field)) {
        [data[inner], data[inner + 1]] = [data[inner + 1], data[inner]];
        frames.push(snapshot(data));
      }
    }
  }
  return { sorted: data, frames, complexity: "O(n^2)" };
};

// Insertion sort grows a sorted prefix by shifting larger values to the right.
export const insertionSort = (records, field) => {
  const data = snapshot(records);
  const frames = [snapshot(data)];
  for (let index = 1; index < data.length; index += 1) {
    const key = data[index];
    let prev = index - 1;
    while (prev >= 0 && valueForField(data[prev], field) > valueForField(key, field)) {
      data[prev + 1] = data[prev];
      prev -= 1;
      frames.push(snapshot(data));
    }
    data[prev + 1] = key;
    frames.push(snapshot(data));
  }
  return { sorted: data, frames, complexity: "O(n^2)" };
};

// Selection sort chooses the next minimum element for each position.
export const selectionSort = (records, field) => {
  const data = snapshot(records);
  const frames = [snapshot(data)];
  for (let index = 0; index < data.length; index += 1) {
    let minIndex = index;
    for (let inner = index + 1; inner < data.length; inner += 1) {
      if (valueForField(data[inner], field) < valueForField(data[minIndex], field)) minIndex = inner;
    }
    if (minIndex !== index) {
      [data[index], data[minIndex]] = [data[minIndex], data[index]];
      frames.push(snapshot(data));
    }
  }
  return { sorted: data, frames, complexity: "O(n^2)" };
};

const mergeFrames = [];
// Merge sort divides the input recursively, then merges sorted halves.
const mergeSortRecursive = (array, field) => {
  if (array.length <= 1) return array;
  const midpoint = Math.floor(array.length / 2);
  const left = mergeSortRecursive(array.slice(0, midpoint), field);
  const right = mergeSortRecursive(array.slice(midpoint), field);
  const merged = [];
  while (left.length && right.length) merged.push(valueForField(left[0], field) <= valueForField(right[0], field) ? left.shift() : right.shift());
  const result = [...merged, ...left, ...right];
  mergeFrames.push(snapshot(result));
  return result;
};

export const mergeSort = (records, field) => {
  mergeFrames.length = 0;
  const sorted = mergeSortRecursive(snapshot(records), field);
  return { sorted, frames: [snapshot(records), ...mergeFrames], complexity: "O(n log n)" };
};

const quickFrames = [];
// Quick sort partitions around a pivot and recursively sorts both partitions.
const quickSortRecursive = (array, field) => {
  if (array.length <= 1) return array;
  const pivot = array[array.length - 1];
  const left = [];
  const right = [];
  for (let index = 0; index < array.length - 1; index += 1) {
    if (valueForField(array[index], field) <= valueForField(pivot, field)) left.push(array[index]); else right.push(array[index]);
  }
  const result = [...quickSortRecursive(left, field), pivot, ...quickSortRecursive(right, field)];
  quickFrames.push(snapshot(result));
  return result;
};

export const quickSort = (records, field) => {
  quickFrames.length = 0;
  const sorted = quickSortRecursive(snapshot(records), field);
  return { sorted, frames: [snapshot(records), ...quickFrames], complexity: "O(n log n) average" };
};

export const sorterMap = { bubbleSort, insertionSort, selectionSort, mergeSort, quickSort };
export const runMeasuredSearch = (algorithm, records, field, value) => measureExecution(() => algorithm(records, field, value));
export const complexityText = {
  linear: "Linear search inspects records sequentially: O(n).",
  binary: "Binary search requires sorted values and halves the search space: O(log n)."
};
