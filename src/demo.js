/**
 * 函数式编程演示
 * 展示所有核心概念的实际应用
 */

import { 
  add, multiply, calculateTax, processOrder, 
  capitalize, unique, sum, average 
} from './core/pure-functions.js';

import { 
  updateUser, append, remove, sort, 
  ImmutableSet, ImmutableMap, createStore, createHistory 
} from './core/immutability.js';

import { 
  memoize, debounce, 
  compose as composeHOF, pipe as pipeHOF, 
  createValidator, required, minLength, pattern 
} from './core/higher-order.js';

import { 
  pipe, compose, Maybe, Result, 
  processWords, calculateDiscountPrice, validateUsername, 
  createPipeline 
} from './core/composition.js';

import { 
  curry, partial, add as addCurried, multiply as multiplyCurried,
  map, filter, reduce, filter as filterCurried, prop, assoc, pick,
  createProcessor, query, when, defaultTo
} from './core/currying.js';

import {
  addToCart, removeFromCart, updateCartItemQuantity,
  getCartItemCount, processOrder as processShoppingOrder,
  createShoppingCartSystem
} from './examples/shopping-cart.js';

import {
  parseCSV, cleanData, Cleaners, ValidationRules,
  analyzeSalesData, analyzeUserBehavior, checkDataQuality
} from './examples/data-processing.js';

import * as FP from './utils/fp-utils.js';

console.log('=== JavaScript 函数式编程实践演示 ===\n');

// ========== 1. 纯函数 ==========
console.log('1. 纯函数示例');
console.log('-------------------');

const amount = 100;
const taxRate = 0.08;
console.log(`计算税后金额: ${amount} + ${taxRate * 100}% = ${calculateTax(amount, taxRate)}`);

const numbers = [1, 2, 3, 4, 5];
console.log(`数组求和: [${numbers}] = ${sum(numbers)}`);
console.log(`数组平均值: [${numbers}] = ${average(numbers)}`);

const words = ['hello', 'world', 'hello', 'javascript'];
console.log(`去重: [${words}] = [${unique(words)}]`);

console.log('\n');

// ========== 2. 不可变性 ==========
console.log('2. 不可变性示例');
console.log('-------------------');

const user = { id: 1, name: 'Alice', age: 25 };
const updatedUser = updateUser(user, { age: 26 });
console.log('原始用户:', user);
console.log('更新后用户:', updatedUser);
console.log('原始对象未改变:', user.age === 25);

const items = [1, 2, 3];
const newItems = append(items, 4);
console.log(`原数组: [${items}]`);
console.log(`添加后: [${newItems}]`);

// 历史记录示例
const history = createHistory();
history.push({ count: 0 });
history.push({ count: 1 });
history.push({ count: 2 });
console.log('当前状态:', history.getCurrentState());
console.log('撤销后:', history.undo());
console.log('重做后:', history.redo());

console.log('\n');

// ========== 3. 高阶函数 ==========
console.log('3. 高阶函数示例');
console.log('-------------------');

const double = map(x => x * 2);
const isEven = x => x % 2 === 0;
const filterEven = filter(isEven);

console.log(`双倍数组: [${numbers}] => [${double(numbers)}]`);
console.log(`过滤偶数: [${numbers}] => [${filterEven(numbers)}]`);

// 函数记忆化
const fibonacci = memoize(n => {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
});

console.log('斐波那契数列 (使用记忆化):');
console.time('fib(30)');
console.log(`fib(30) = ${fibonacci(30)}`);
console.timeEnd('fib(30)');

console.log('\n');

// ========== 4. 函数组合 ==========
console.log('4. 函数组合示例');
console.log('-------------------');

const processText = pipe(
  x => x.trim(),
  x => x.toLowerCase(),
  x => x.split(' '),
  x => x.map(word => word.charAt(0).toUpperCase() + word.slice(1)),
  x => x.join(' ')
);

const text = '  hello   functional   programming  ';
console.log(`原文本: "${text}"`);
console.log(`处理后: "${processText(text)}"`);

// 使用 Maybe 处理可能的空值
const safeDivide = (a, b) => 
  b === 0 ? Maybe.of(null) : Maybe.of(a / b);

const result1 = safeDivide(10, 2);
const result2 = safeDivide(10, 0);

console.log(`10 / 2 = ${result1.getOrElse('错误')}`);
console.log(`10 / 0 = ${result2.getOrElse('错误：除零')}`);

// 验证用户名
const username1 = validateUsername('john_doe');
const username2 = validateUsername('a');
const username3 = validateUsername('user@123');

console.log(`验证 'john_doe': ${username1.isOk() ? '✓ 有效' : '✗ ' + username1.error}`);
console.log(`验证 'a': ${username2.isOk() ? '✓ 有效' : '✗ ' + username2.error}`);
console.log(`验证 'user@123': ${username3.isOk() ? '✓ 有效' : '✗ ' + username3.error}`);

console.log('\n');

// ========== 5. 柯里化 ==========
console.log('5. 柯里化示例');
console.log('-------------------');

const add5 = addCurried(5);
const multiplyBy3 = multiplyCurried(3);

console.log(`add5(10) = ${add5(10)}`);
console.log(`multiplyBy3(4) = ${multiplyBy3(4)}`);

// 数据查询
const users = [
  { id: 1, name: 'Alice', age: 25, isActive: true },
  { id: 2, name: 'Bob', age: 30, isActive: false },
  { id: 3, name: 'Charlie', age: 22, isActive: true },
  { id: 4, name: 'David', age: 28, isActive: true }
];

const getActiveAdults = pipe(
  filterCurried(user => user.isActive),
  filterCurried(user => user.age >= 25),
  FP.map(pick(['id', 'name', 'age']))
);

console.log('活跃的成年用户:');
console.log(getActiveAdults(users));

console.log('\n');

// ========== 6. 购物车系统 ==========
console.log('6. 购物车系统示例');
console.log('-------------------');

const shop = createShoppingCartSystem();
const products = shop.getProducts();
let cart = shop.createCart('user123');

console.log('可用商品:');
products.forEach(p => 
  console.log(`- ${p.name}: $${p.price} (库存: ${p.stock})`)
);

// 添加商品到购物车
const cartResult1 = addToCart(products[0], 2, cart);
if (cartResult1.isOk()) {
  cart = cartResult1.value;
  console.log(`\n✓ 添加 2x ${products[0].name} 到购物车`);
}

const cartResult2 = addToCart(products[1], 1, cart);
if (cartResult2.isOk()) {
  cart = cartResult2.value;
  console.log(`✓ 添加 1x ${products[1].name} 到购物车`);
}

console.log(`\n购物车商品数量: ${getCartItemCount(cart)}`);
console.log('购物车内容:');
cart.items.forEach(item => 
  console.log(`- ${item.productName}: ${item.quantity}x $${item.price} = $${item.price * item.quantity}`)
);

// 处理订单
const orderConfig = {
  ...shop.orderConfig,
  shippingInfo: { address: '123 Main St', city: 'Springfield' },
  paymentInfo: { method: 'credit_card', last4: '1234' }
};

const orderResult = processShoppingOrder(orderConfig, cart);
if (orderResult.isOk()) {
  const order = orderResult.value;
  console.log('\n订单详情:');
  console.log(`- 小计: $${order.subtotal.toFixed(2)}`);
  console.log(`- 税费: $${order.tax.toFixed(2)}`);
  console.log(`- 运费: $${order.shipping.toFixed(2)}`);
  console.log(`- 总计: $${order.total.toFixed(2)}`);
}

console.log('\n');

// ========== 7. 数据处理 ==========
console.log('7. 数据处理示例');
console.log('-------------------');

// CSV 数据处理
const csvData = `name,email,age
John Doe,john@example.com,25
Jane Smith,jane@example.com,30
Bob Johnson,bob@example.com,invalid`;

const parsedData = parseCSV(',', true, csvData);
console.log('解析的CSV数据:');
console.log(parsedData);

// 数据质量检查
const dataRules = {
  name: [ValidationRules.required],
  email: [ValidationRules.required, ValidationRules.email],
  age: [ValidationRules.required, value => {
    const num = Number(value);
    return isNaN(num) ? 'Must be a number' : null;
  }]
};

const qualityReport = checkDataQuality(dataRules, parsedData);
console.log('\n数据质量报告:');
console.log(`- 总记录数: ${qualityReport.totalRecords}`);
console.log(`- 有效记录: ${qualityReport.validRecords}`);
console.log(`- 无效记录: ${qualityReport.invalidRecords}`);
console.log(`- 质量评分: ${qualityReport.qualityScore.toFixed(2)}%`);

// 销售数据分析
const salesData = [
  { date: '2024-01-01', product: 'Widget A', amount: 100, region: 'north' },
  { date: '2024-01-02', product: 'Widget B', amount: 150, region: 'south' },
  { date: '2024-01-03', product: 'Widget A', amount: 200, region: 'north' },
  { date: '2024-01-04', product: 'Widget C', amount: 75, region: 'east' },
  { date: '2024-01-05', product: 'Widget B', amount: 125, region: 'west' }
];

const salesAnalysis = analyzeSalesData(salesData);
console.log('\n销售分析结果:');
salesAnalysis.forEach(product => {
  console.log(`- ${product.product}:`);
  console.log(`  总销售额: $${product.totalSales}`);
  console.log(`  平均销售额: $${product.averageSale.toFixed(2)}`);
  console.log(`  销售次数: ${product.salesCount}`);
  console.log(`  覆盖区域: ${product.regions.join(', ')}`);
});

console.log('\n');

// ========== 8. 函数式编程工具库 ==========
console.log('8. 函数式编程工具库示例');
console.log('-------------------');

// 使用工具库进行复杂数据转换
const complexData = [
  { id: 1, name: 'Product A', price: 100, category: 'electronics', tags: ['new', 'featured'] },
  { id: 2, name: 'Product B', price: 50, category: 'books', tags: ['sale'] },
  { id: 3, name: 'Product C', price: 150, category: 'electronics', tags: ['featured'] },
  { id: 4, name: 'Product D', price: 30, category: 'books', tags: ['new', 'sale'] }
];

const processProducts = FP.pipe(
  FP.filter(p => p.price >= 50),
  FP.map(FP.pick(['id', 'name', 'price', 'tags'])),
  FP.map(p => FP.assoc('discountPrice', p.price * 0.9, p)),
  FP.sort((a, b) => a.discountPrice - b.discountPrice),
  FP.groupBy(p => p.tags.includes('featured') ? 'featured' : 'regular')
);

const processedProducts = processProducts(complexData);
console.log('处理后的产品数据:');
console.log(JSON.stringify(processedProducts, null, 2));

// 函数组合示例
const processUserInput = FP.pipe(
  FP.trim,
  FP.toLowerCase,
  FP.replace(/[^a-z0-9]/g, ''),
  FP.when(
    str => str.length > 10,
    str => str.substring(0, 10)
  ),
  FP.defaultTo('anonymous')
);

console.log('\n用户输入处理:');
console.log(`"  Hello World!  " => "${processUserInput('  Hello World!  ')}"`);
console.log(`"User@123#456789" => "${processUserInput('User@123#456789')}"`);
console.log(`"" => "${processUserInput('')}"`);

console.log('\n=== 演示完成 ===');