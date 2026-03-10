// Stack ADT supports LIFO operations and classic expression-processing demonstrations.
export class Stack {
  constructor() { this.items = []; }
  push(item) { this.items.push(item); }
  pop() { return this.items.pop(); }
  peek() { return this.items[this.items.length - 1]; }
  isEmpty() { return this.items.length === 0; }
  static precedence(operator) { return { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 }[operator] || 0; }
  // Shunting-yard style conversion from infix notation to postfix notation.
  infixToPostfix(expression) {
    const operators = new Stack();
    let output = "";
    for (const token of expression.replace(/\s+/g, "")) {
      if (/[A-Za-z0-9]/.test(token)) output += token;
      else if (token === "(") operators.push(token);
      else if (token === ")") {
        while (!operators.isEmpty() && operators.peek() !== "(") output += operators.pop();
        operators.pop();
      } else {
        while (!operators.isEmpty() && Stack.precedence(operators.peek()) >= Stack.precedence(token)) output += operators.pop();
        operators.push(token);
      }
    }
    while (!operators.isEmpty()) output += operators.pop();
    return output;
  }
  // Balanced symbol checking is a direct stack application for nested delimiters.
  isBalanced(expression) {
    const working = new Stack();
    const pairs = { ")": "(", "]": "[", "}": "{" };
    for (const token of expression) {
      if ("([{".includes(token)) working.push(token);
      else if (")]}".includes(token) && working.pop() !== pairs[token]) return false;
    }
    return working.isEmpty();
  }
  // Postfix evaluation resolves operators using the latest two operands on the stack.
  evaluatePostfix(expression) {
    const temp = new Stack();
    for (const token of expression) {
      if (/\d/.test(token)) temp.push(Number(token));
      else {
        const right = temp.pop();
        const left = temp.pop();
        if (token === "+") temp.push(left + right);
        if (token === "-") temp.push(left - right);
        if (token === "*") temp.push(left * right);
        if (token === "/") temp.push(left / right);
      }
    }
    return temp.pop();
  }
}
