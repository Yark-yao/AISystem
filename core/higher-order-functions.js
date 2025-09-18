/**
 * 高阶函数示例
 * 高阶函数是接受函数作为参数或返回函数的函数
 */

// 基础高阶函数
export const map = (fn) => (arr) => arr.map(fn);

export const filter = (predicate) => (arr) => arr.filter(predicate);

export const reduce = (fn, initial) => (arr) => arr.reduce(fn, initial);

// 函数装饰器
export const memoize = (fn) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

export const debounce = (fn, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};

export const throttle = (fn, limit) => {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

export const once = (fn) => {
  let called = false;
  let result;
  return (...args) => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
};

// 条件执行
export const when = (predicate, fn) => (value) => 
  predicate(value) ? fn(value) : value;

export const unless = (predicate, fn) => (value) => 
  !predicate(value) ? fn(value) : value;

export const ifElse = (predicate, onTrue, onFalse) => (value) =>
  predicate(value) ? onTrue(value) : onFalse(value);

// 函数组合工具
export const identity = (x) => x;

export const constant = (value) => () => value;

export const negate = (fn) => (...args) => !fn(...args);

// 数组处理高阶函数
export const sortBy = (fn) => (arr) => 
  [...arr].sort((a, b) => {
    const aVal = fn(a);
    const bVal = fn(b);
    return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
  });

export const groupBy = (fn) => (arr) => 
  arr.reduce((groups, item) => {
    const key = fn(item);
    return {
      ...groups,
      [key]: [...(groups[key] || []), item]
    };
  }, {});

export const partition = (predicate) => (arr) => 
  arr.reduce(
    ([pass, fail], item) => 
      predicate(item) 
        ? [[...pass, item], fail]
        : [pass, [...fail, item]],
    [[], []]
  );

// 异步高阶函数
export const asyncMap = (fn) => async (arr) => 
  Promise.all(arr.map(fn));

export const asyncFilter = (predicate) => async (arr) => {
  const results = await Promise.all(arr.map(predicate));
  return arr.filter((_, index) => results[index]);
};

export const retry = (fn, maxAttempts = 3, delay = 1000) => 
  async (...args) => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn(...args);
      } catch (error) {
        if (attempt === maxAttempts) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  };

// 管道操作
export const pipe = (...fns) => (value) => 
  fns.reduce((acc, fn) => fn(acc), value);

export const compose = (...fns) => (value) => 
  fns.reduceRight((acc, fn) => fn(acc), value);

// 异步管道
export const asyncPipe = (...fns) => async (value) => {
  let result = value;
  for (const fn of fns) {
    result = await fn(result);
  }
  return result;
};

// 分支处理
export const branch = (predicate, onTrue, onFalse = identity) => (value) =>
  predicate(value) ? onTrue(value) : onFalse(value);

export const switchCase = (cases, defaultCase = identity) => (value) => {
  for (const [predicate, fn] of cases) {
    if (predicate(value)) {
      return fn(value);
    }
  }
  return defaultCase(value);
};

// 函数组合示例
export const processNumbers = pipe(
  filter(x => x > 0),           // 过滤正数
  map(x => x * 2),              // 乘以2
  sortBy(identity),             // 排序
  reduce((acc, x) => acc + x, 0) // 求和
);

export const processStrings = pipe(
  filter(str => str.length > 3), // 过滤长度大于3的字符串
  map(str => str.toLowerCase()), // 转小写
  map(str => str.trim()),        // 去空格
  groupBy(str => str[0])         // 按首字母分组
);

// 实用工具函数
export const tap = (fn) => (value) => {
  fn(value);
  return value;
};

export const trace = (label) => tap(value => 
  console.log(`${label}:`, value)
);

export const fork = (join, fn1, fn2) => (value) =>
  join(fn1(value), fn2(value));

export const converge = (converging, branches) => (value) =>
  converging(...branches.map(fn => fn(value)));