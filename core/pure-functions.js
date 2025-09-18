/**
 * 纯函数示例
 * 纯函数的特点：
 * 1. 相同输入总是产生相同输出
 * 2. 没有副作用
 * 3. 不修改外部状态
 */

// 纯函数示例
export const add = (a, b) => a + b;

export const multiply = (a, b) => a * b;

export const square = (x) => x * x;

// 字符串处理纯函数
export const capitalize = (str) => 
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

export const reverse = (str) => str.split('').reverse().join('');

// 数组处理纯函数
export const doubleArray = (arr) => arr.map(x => x * 2);

export const filterEven = (arr) => arr.filter(x => x % 2 === 0);

export const sum = (arr) => arr.reduce((acc, curr) => acc + curr, 0);

// 对象处理纯函数（保持不可变性）
export const addProperty = (obj, key, value) => ({
  ...obj,
  [key]: value
});

export const removeProperty = (obj, key) => {
  const { [key]: removed, ...rest } = obj;
  return rest;
};

export const updateProperty = (obj, key, value) => ({
  ...obj,
  [key]: value
});

// 深度克隆（保持不可变性）
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }
  
  if (obj instanceof Array) {
    return obj.map(item => deepClone(item));
  }
  
  if (typeof obj === 'object') {
    const cloned = {};
    Object.keys(obj).forEach(key => {
      cloned[key] = deepClone(obj[key]);
    });
    return cloned;
  }
};

// 不纯函数示例（用于对比）
let globalCounter = 0;

// 这是不纯函数 - 依赖外部状态
export const impureIncrement = () => ++globalCounter;

// 这是不纯函数 - 有副作用
export const impureLog = (message) => {
  console.log(message); // 副作用
  return message;
};

// 纯函数版本
export const pureIncrement = (counter) => counter + 1;

export const pureLog = (message) => ({
  message,
  log: () => console.log(message) // 返回函数而不是直接执行
});