/**
 * 纯函数测试
 */

import { test } from 'node:test';
import assert from 'node:assert';
import {
  calculateTax,
  addToCart,
  add,
  multiply,
  capitalize,
  reverse,
  sum,
  average,
  unique,
  when,
  unless,
  processOrder
} from '../core/pure-functions.js';

test('calculateTax - 计算税后金额', () => {
  assert.strictEqual(calculateTax(100, 0.1), 110);
  assert.strictEqual(calculateTax(50, 0.08), 54);
  assert.strictEqual(calculateTax(0, 0.1), 0);
});

test('addToCart - 添加商品到购物车', () => {
  const cart = [];
  const item = { id: 1, name: 'Book', price: 20 };
  const newCart = addToCart(cart, item);
  
  assert.strictEqual(newCart.length, 1);
  assert.strictEqual(cart.length, 0); // 原数组未改变
  assert.deepStrictEqual(newCart[0], item);
});

test('数学运算函数', () => {
  assert.strictEqual(add(2, 3), 5);
  assert.strictEqual(multiply(4, 5), 20);
  assert.strictEqual(add(-1, 1), 0);
});

test('字符串处理函数', () => {
  assert.strictEqual(capitalize('hello'), 'Hello');
  assert.strictEqual(capitalize('WORLD'), 'World');
  assert.strictEqual(reverse('hello'), 'olleh');
});

test('数组操作函数', () => {
  assert.strictEqual(sum([1, 2, 3, 4, 5]), 15);
  assert.strictEqual(average([2, 4, 6, 8]), 5);
  assert.deepStrictEqual(unique([1, 2, 2, 3, 3, 3]), [1, 2, 3]);
});

test('条件逻辑函数', () => {
  const isPositive = n => n > 0;
  const double = n => n * 2;
  
  const whenPositive = when(isPositive, double);
  assert.strictEqual(whenPositive(5), 10);
  assert.strictEqual(whenPositive(-5), -5);
  
  const unlessPositive = unless(isPositive, double);
  assert.strictEqual(unlessPositive(5), 5);
  assert.strictEqual(unlessPositive(-5), -10);
});

test('processOrder - 订单处理', () => {
  const order = {
    id: 'order123',
    items: [
      { price: 100, quantity: 2 },
      { price: 50, quantity: 1 }
    ]
  };
  
  const processed = processOrder(order, 0.08, 0.1);
  
  assert.strictEqual(processed.subtotal, 250);
  assert.strictEqual(processed.discount, 25);
  assert.strictEqual(processed.tax, 18);
  assert.strictEqual(processed.total, 243);
});