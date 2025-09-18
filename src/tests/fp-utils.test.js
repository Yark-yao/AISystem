/**
 * 函数式编程工具库测试
 */

import { test } from 'node:test';
import assert from 'node:assert';
import * as FP from '../utils/fp-utils.js';

test('compose - 函数组合', () => {
  const add1 = x => x + 1;
  const multiply2 = x => x * 2;
  const subtract3 = x => x - 3;
  
  const composed = FP.compose(subtract3, multiply2, add1);
  assert.strictEqual(composed(5), 9); // (5 + 1) * 2 - 3 = 9
});

test('pipe - 函数管道', () => {
  const trim = str => str.trim();
  const toUpper = str => str.toUpperCase();
  const addExclamation = str => str + '!';
  
  const piped = FP.pipe(trim, toUpper, addExclamation);
  assert.strictEqual(piped('  hello  '), 'HELLO!');
});

test('curry - 柯里化', () => {
  const add3 = FP.curry((a, b, c) => a + b + c);
  
  assert.strictEqual(add3(1)(2)(3), 6);
  assert.strictEqual(add3(1, 2)(3), 6);
  assert.strictEqual(add3(1)(2, 3), 6);
  assert.strictEqual(add3(1, 2, 3), 6);
});

test('数组操作函数', () => {
  const arr = [1, 2, 3, 4, 5];
  
  assert.strictEqual(FP.head(arr), 1);
  assert.deepStrictEqual(FP.tail(arr), [2, 3, 4, 5]);
  assert.strictEqual(FP.last(arr), 5);
  assert.deepStrictEqual(FP.init(arr), [1, 2, 3, 4]);
  
  assert.deepStrictEqual(FP.take(3, arr), [1, 2, 3]);
  assert.deepStrictEqual(FP.drop(2, arr), [3, 4, 5]);
  
  assert.deepStrictEqual(FP.unique([1, 2, 2, 3, 3, 3]), [1, 2, 3]);
  
  const arr1 = [1, 2, 3];
  const arr2 = [2, 3, 4];
  assert.deepStrictEqual(FP.intersection(arr1, arr2), [2, 3]);
  assert.deepStrictEqual(FP.difference(arr1, arr2), [1]);
  assert.deepStrictEqual(FP.union(arr1, arr2), [1, 2, 3, 4]);
});

test('对象操作函数', () => {
  const obj = { a: 1, b: 2, c: 3 };
  
  assert.strictEqual(FP.prop('b', obj), 2);
  assert.deepStrictEqual(FP.props(['a', 'c'], obj), [1, 3]);
  assert.strictEqual(FP.path(['a'], obj), 1);
  
  assert.deepStrictEqual(FP.assoc('d', 4, obj), { a: 1, b: 2, c: 3, d: 4 });
  assert.deepStrictEqual(FP.dissoc('b', obj), { a: 1, c: 3 });
  
  assert.deepStrictEqual(FP.pick(['a', 'b'], obj), { a: 1, b: 2 });
  assert.deepStrictEqual(FP.omit(['b'], obj), { a: 1, c: 3 });
});

test('逻辑函数', () => {
  const isEven = x => x % 2 === 0;
  const isPositive = x => x > 0;
  
  const isOdd = FP.not(isEven);
  assert.strictEqual(isOdd(3), true);
  assert.strictEqual(isOdd(4), false);
  
  const isEvenAndPositive = FP.and(isEven, isPositive);
  assert.strictEqual(isEvenAndPositive(4), true);
  assert.strictEqual(isEvenAndPositive(-4), false);
  assert.strictEqual(isEvenAndPositive(3), false);
});

test('memoize - 记忆化', () => {
  let callCount = 0;
  const expensiveOperation = FP.memoize((n) => {
    callCount++;
    return n * n;
  });
  
  assert.strictEqual(expensiveOperation(5), 25);
  assert.strictEqual(callCount, 1);
  
  assert.strictEqual(expensiveOperation(5), 25);
  assert.strictEqual(callCount, 1); // 没有重新计算
  
  assert.strictEqual(expensiveOperation(6), 36);
  assert.strictEqual(callCount, 2);
});

test('类型检查函数', () => {
  assert.strictEqual(FP.isNull(null), true);
  assert.strictEqual(FP.isNull(undefined), false);
  
  assert.strictEqual(FP.isNumber(42), true);
  assert.strictEqual(FP.isNumber('42'), false);
  assert.strictEqual(FP.isNumber(NaN), false);
  
  assert.strictEqual(FP.isArray([1, 2, 3]), true);
  assert.strictEqual(FP.isArray('123'), false);
  
  assert.strictEqual(FP.isEmpty(''), true);
  assert.strictEqual(FP.isEmpty([]), true);
  assert.strictEqual(FP.isEmpty({}), true);
  assert.strictEqual(FP.isEmpty('hello'), false);
  assert.strictEqual(FP.isEmpty([1]), false);
});

test('实用工具函数', () => {
  // tap
  let sideEffect = null;
  const result = FP.pipe(
    FP.add(1),
    FP.tap(x => sideEffect = x),
    FP.multiply(2)
  )(5);
  assert.strictEqual(result, 12); // (5 + 1) * 2
  assert.strictEqual(sideEffect, 6); // tap 捕获中间值
  
  // defaultTo
  assert.strictEqual(FP.defaultTo(0, null), 0);
  assert.strictEqual(FP.defaultTo(0, undefined), 0);
  assert.strictEqual(FP.defaultTo(0, 5), 5);
  
  // range
  assert.deepStrictEqual(FP.range(1, 5), [1, 2, 3, 4]);
  assert.deepStrictEqual(FP.range(0, 10, 2), [0, 2, 4, 6, 8]);
});

test('groupBy - 分组', () => {
  const people = [
    { name: 'Alice', age: 25 },
    { name: 'Bob', age: 30 },
    { name: 'Charlie', age: 25 },
    { name: 'David', age: 30 }
  ];
  
  const grouped = FP.groupBy(FP.prop('age'), people);
  
  assert.strictEqual(grouped[25].length, 2);
  assert.strictEqual(grouped[30].length, 2);
  assert.strictEqual(grouped[25][0].name, 'Alice');
  assert.strictEqual(grouped[30][0].name, 'Bob');
});