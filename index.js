/**
 * JavaScript 函数式编程实践 - 主入口文件
 * 展示各种函数式编程概念和技术的使用
 */

// 导入核心模块
import * as pureFunctions from './core/pure-functions.js';
import * as immutability from './core/immutability.js';
import * as higherOrderFunctions from './core/higher-order-functions.js';
import * as curryingPartial from './core/currying-partial.js';
import * as functorsMonads from './core/functors-monads.js';

// 导入测试
import { runAllTests } from './test.js';

console.log('🎯 JavaScript 函数式编程实践\n');

console.log('这个项目展示了JavaScript中函数式编程的核心概念：\n');

// 1. 纯函数示例
console.log('=== 1. 纯函数 (Pure Functions) ===');
console.log('纯函数特点：相同输入总是产生相同输出，无副作用');

const numbers = [1, 2, 3, 4, 5];
console.log(`原数组: [${numbers}]`);
console.log(`翻倍后: [${pureFunctions.doubleArray(numbers)}]`);
console.log(`原数组未改变: [${numbers}]\n`);

// 2. 不可变性示例
console.log('=== 2. 不可变性 (Immutability) ===');
console.log('数据结构在操作后保持不变，返回新的数据结构');

const originalList = new immutability.ImmutableList([1, 2, 3]);
const newList = originalList.add(4).update(0, 10);
console.log(`原列表: ${originalList.toArray()}`);
console.log(`新列表: ${newList.toArray()}\n`);

// 3. 高阶函数示例
console.log('=== 3. 高阶函数 (Higher-Order Functions) ===');
console.log('接受函数作为参数或返回函数的函数');

const processData = higherOrderFunctions.pipe(
  higherOrderFunctions.filter(x => x > 0),
  higherOrderFunctions.map(x => x * 2),
  arr => arr.reduce((sum, x) => sum + x, 0)
);

const testData = [-1, 2, -3, 4, 5];
console.log(`输入数据: [${testData}]`);
console.log(`处理结果: ${processData(testData)} (过滤正数 -> 翻倍 -> 求和)\n`);

// 4. 柯里化示例
console.log('=== 4. 柯里化 (Currying) ===');
console.log('将多参数函数转换为单参数函数序列');

const add = curryingPartial.curry((a, b, c) => a + b + c);
const add5 = add(5);
const add5And3 = add5(3);

console.log(`柯里化加法: add(1)(2)(3) = ${add(1)(2)(3)}`);
console.log(`部分应用: add(5)(3)(2) = ${add5And3(2)}\n`);

// 5. 函子和单子示例
console.log('=== 5. 函子和单子 (Functors & Monads) ===');
console.log('提供安全的数据操作和错误处理');

// Maybe函子处理可能为空的值
const safeValue = functorsMonads.Maybe.some(10)
  .map(x => x * 2)
  .map(x => x + 5)
  .getOrElse(0);

const nullValue = functorsMonads.Maybe.none()
  .map(x => x * 2)
  .map(x => x + 5)
  .getOrElse(0);

console.log(`Maybe有值: ${safeValue}`);
console.log(`Maybe空值: ${nullValue}`);

// Either函子处理可能失败的操作
const safeDiv = (a, b) => b === 0 
  ? functorsMonads.Either.left('除零错误') 
  : functorsMonads.Either.right(a / b);

const successResult = safeDiv(10, 2)
  .map(x => x * 3)
  .fold(
    error => `错误: ${error}`,
    value => `结果: ${value}`
  );

const errorResult = safeDiv(10, 0)
  .map(x => x * 3)
  .fold(
    error => `错误: ${error}`,
    value => `结果: ${value}`
  );

console.log(`安全除法成功: ${successResult}`);
console.log(`安全除法失败: ${errorResult}\n`);

// 6. 实际应用示例
console.log('=== 6. 实际应用场景 ===');
console.log('函数式编程在数据处理中的应用');

const users = [
  { name: 'Alice', age: 28, active: true },
  { name: 'Bob', age: 32, active: false },
  { name: 'Charlie', age: 25, active: true }
];

const processUsers = higherOrderFunctions.pipe(
  higherOrderFunctions.filter(user => user.active),
  higherOrderFunctions.map(user => ({ ...user, displayName: `${user.name} (${user.age}岁)` })),
  higherOrderFunctions.sortBy(user => user.age)
);

const processedUsers = processUsers(users);
console.log('活跃用户处理结果:');
processedUsers.forEach(user => {
  console.log(`- ${user.displayName}`);
});

console.log('\n=== 函数式编程的优势 ===');
console.log('✓ 代码更可预测和可测试');
console.log('✓ 更好的模块化和组合性');
console.log('✓ 减少副作用和状态管理复杂性');
console.log('✓ 更容易并行化和优化');
console.log('✓ 声明式编程风格，代码更易读');

console.log('\n📚 学习建议:');
console.log('1. 从纯函数开始，避免副作用');
console.log('2. 掌握数组方法：map、filter、reduce');
console.log('3. 学习函数组合和管道操作');
console.log('4. 理解柯里化和偏应用的用途');
console.log('5. 探索函子和单子的实际应用');

console.log('\n🚀 运行其他示例:');
console.log('- npm run examples  # 运行实际应用示例');
console.log('- npm test          # 运行测试用例');

// 运行测试
console.log('\n' + '='.repeat(50));
runAllTests();