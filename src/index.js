/**
 * JavaScript 函数式编程实践
 * 主入口文件
 */

// 导出所有核心模块
export * from './core/pure-functions.js';
export * from './core/immutability.js';
export * from './core/higher-order.js';
export * from './core/composition.js';
export * from './core/currying.js';

// 导出工具库
export * as FP from './utils/fp-utils.js';

// 导出示例
export * from './examples/shopping-cart.js';
export * from './examples/data-processing.js';

// 欢迎信息
console.log(`
╔══════════════════════════════════════════╗
║   JavaScript 函数式编程实践工具库         ║
╠══════════════════════════════════════════╣
║                                          ║
║  核心概念:                               ║
║  • 纯函数 (Pure Functions)               ║
║  • 不可变性 (Immutability)               ║
║  • 高阶函数 (Higher-Order Functions)     ║
║  • 函数组合 (Function Composition)       ║
║  • 柯里化 (Currying)                     ║
║                                          ║
║  使用方法:                               ║
║  1. import { 函数名 } from './index.js'  ║
║  2. import * as FP from './index.js'     ║
║                                          ║
║  运行演示: npm run demo                  ║
║                                          ║
╚══════════════════════════════════════════╝
`);

// 导出一个快速开始的例子
export const quickStart = () => {
  console.log('快速开始示例：\n');
  
  // 导入需要的函数
  import('./utils/fp-utils.js').then(({ pipe, map, filter, reduce, add }) => {
    // 数据处理管道
    const processNumbers = pipe(
      filter(x => x > 0),        // 过滤正数
      map(x => x * 2),          // 翻倍
      reduce(add, 0)            // 求和
    );
    
    const numbers = [-2, -1, 0, 1, 2, 3, 4, 5];
    const result = processNumbers(numbers);
    
    console.log(`原始数据: [${numbers}]`);
    console.log(`处理结果: ${result}`);
    console.log('处理步骤:');
    console.log('1. 过滤正数: [1, 2, 3, 4, 5]');
    console.log('2. 翻倍: [2, 4, 6, 8, 10]');
    console.log('3. 求和: 30');
  });
};