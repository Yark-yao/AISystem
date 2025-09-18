/**
 * 纯函数示例
 * 纯函数的特点：
 * 1. 相同的输入总是返回相同的输出
 * 2. 没有副作用（不修改外部状态）
 * 3. 不依赖外部状态
 */

// ❌ 非纯函数示例 - 依赖外部变量
let taxRate = 0.1;
function calculateTaxImpure(amount) {
  return amount + (amount * taxRate); // 依赖外部的 taxRate
}

// ✅ 纯函数示例 - 所有依赖都通过参数传入
export function calculateTax(amount, rate) {
  return amount + (amount * rate);
}

// ❌ 非纯函数示例 - 修改外部状态
const shoppingCart = [];
function addToCartImpure(item) {
  shoppingCart.push(item); // 修改外部数组
  return shoppingCart;
}

// ✅ 纯函数示例 - 返回新数组而不修改原数组
export function addToCart(cart, item) {
  return [...cart, item]; // 创建并返回新数组
}

// ❌ 非纯函数示例 - 产生副作用
function saveUserImpure(user) {
  console.log('Saving user:', user); // 副作用：控制台输出
  localStorage.setItem('user', JSON.stringify(user)); // 副作用：修改 localStorage
  return user;
}

// ✅ 纯函数示例 - 将副作用分离
export function createUser(name, email) {
  return {
    id: generateId(name, email),
    name,
    email,
    createdAt: new Date().toISOString()
  };
}

// 纯函数：确定性的ID生成
function generateId(name, email) {
  return `${name.toLowerCase()}_${email.replace('@', '_at_')}`;
}

// 更多纯函数示例

// 数学运算
export const add = (a, b) => a + b;
export const multiply = (a, b) => a * b;
export const divide = (a, b) => b !== 0 ? a / b : null;

// 字符串处理
export const capitalize = (str) => 
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

export const reverse = (str) => str.split('').reverse().join('');

// 数组操作
export const sum = (numbers) => 
  numbers.reduce((acc, num) => acc + num, 0);

export const average = (numbers) => 
  numbers.length > 0 ? sum(numbers) / numbers.length : 0;

export const unique = (array) => [...new Set(array)];

// 对象操作
export const getProperty = (obj, key) => obj[key];

export const setProperty = (obj, key, value) => ({
  ...obj,
  [key]: value
});

export const omitProperty = (obj, key) => {
  const { [key]: _, ...rest } = obj;
  return rest;
};

// 条件逻辑
export const when = (condition, fn) => (value) =>
  condition(value) ? fn(value) : value;

export const unless = (condition, fn) => (value) =>
  condition(value) ? value : fn(value);

// 验证函数
export const isPositive = (n) => n > 0;
export const isEven = (n) => n % 2 === 0;
export const isEmpty = (value) => 
  value == null || 
  (typeof value === 'string' && value.trim() === '') ||
  (Array.isArray(value) && value.length === 0) ||
  (typeof value === 'object' && Object.keys(value).length === 0);

// 示例：使用纯函数构建复杂逻辑
export function processOrder(order, taxRate, discountRate) {
  const subtotal = sum(order.items.map(item => item.price * item.quantity));
  const discount = subtotal * discountRate;
  const afterDiscount = subtotal - discount;
  const tax = calculateTax(afterDiscount, taxRate) - afterDiscount;
  const total = afterDiscount + tax;
  
  return {
    ...order,
    subtotal,
    discount,
    tax,
    total,
    processedAt: new Date().toISOString()
  };
}