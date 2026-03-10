import { ListADT, CircularLinkedList, DoublyLinkedList, SinglyLinkedList } from "../dsa/linkedList.js";
import { Stack } from "../dsa/stack.js";
import { CircularQueue, Queue } from "../dsa/queue.js";
import { HashTable } from "../dsa/hashTable.js";
import { BinaryHeap } from "../dsa/heap.js";

export const buildAlgorithmDemo = (records) => {
  const list = new ListADT();
  records.forEach((record) => list.add(record.sessionID));
  const singly = new SinglyLinkedList();
  const doubly = new DoublyLinkedList();
  const circular = new CircularLinkedList();
  records.slice(0, 4).forEach((record) => {
    singly.append(`${record.timestamp} -> ${record.signalValue}`);
    doubly.append(`${record.athleteID}:${record.heartRate}`);
    circular.append(`${record.sensorType}`);
  });
  const stack = new Stack();
  const postfix = stack.infixToPostfix("A+B*(C-D)");
  const balanced = stack.isBalanced("{[(A+B)*C]}");
  const queue = new Queue();
  const circularQueue = new CircularQueue(4);
  records.slice(0, 3).forEach((record) => { queue.enqueue(record.sessionID); circularQueue.enqueue(record.signalValue); });
  const hash = new HashTable(8);
  records.forEach((record) => hash.set(record.athleteID, record));
  const heap = new BinaryHeap();
  records.forEach((record) => heap.insert({ key: record.powerOutput, value: `${record.sessionID} (${record.powerOutput} W)` }));
  return {
    list: { values: list.toArray(), size: list.size() },
    linked: { singly: singly.toArray(), doubly: doubly.toArrayForward(), circular: circular.toArray(4) },
    stackQueue: { postfix, balanced, expressionValue: stack.evaluatePostfix("23*54*+9-"), queue: queue.toArray(), circularQueue: circularQueue.toArray() },
    hash: { athleteKeys: hash.keys(), sampleLookup: hash.get(records[0]?.athleteID || ""), loadFactor: hash.loadFactor().toFixed(2) },
    heap: { ranked: heap.toSortedArray().slice(0, 3) }
  };
};
