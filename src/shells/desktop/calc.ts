/** 极简四则运算：从左到右计算，足够一个装饰性计算器使用 */
export function evaluateSimple(expr: string): number | null {
  const tokens = expr.match(/\d+(?:\.\d+)?|[+\-×÷]/g);
  if (!tokens || tokens.length === 0) return null;
  let acc = Number(tokens[0]);
  if (Number.isNaN(acc)) return null;
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const n = Number(tokens[i + 1]);
    if (Number.isNaN(n)) break;
    if (op === '+') acc += n;
    else if (op === '-') acc -= n;
    else if (op === '×') acc *= n;
    else if (op === '÷') acc = n === 0 ? Infinity : acc / n;
  }
  return acc;
}
