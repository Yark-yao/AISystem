/**
 * 函数式编程工具库
 * 提供一套完整的函数式编程工具函数
 */

// ========== 核心函数 ==========

// 恒等函数
export const identity = x => x;

// 常量函数
export const constant = value => () => value;

// 空操作函数
export const noop = () => {};

// 函数组合
export const compose = (...fns) => x => 
  fns.reduceRight((acc, fn) => fn(acc), x);

export const pipe = (...fns) => x => 
  fns.reduce((acc, fn) => fn(acc), x);

// 异步组合
export const composeAsync = (...fns) => async x => {
  let result = x;
  for (let i = fns.length - 1; i >= 0; i--) {
    result = await fns[i](result);
  }
  return result;
};

export const pipeAsync = (...fns) => async x => {
  let result = x;
  for (const fn of fns) {
    result = await fn(result);
  }
  return result;
};

// ========== 函数工具 ==========

// 柯里化
export const curry = (fn, arity = fn.length) => {
  return function curried(...args) {
    if (args.length >= arity) {
      return fn.apply(this, args);
    }
    return (...nextArgs) => curried(...args, ...nextArgs);
  };
};

// 反柯里化
export const uncurry = fn => (...args) => {
  return args.reduce((acc, arg) => acc(arg), fn);
};

// 部分应用
export const partial = (fn, ...presetArgs) => 
  (...laterArgs) => fn(...presetArgs, ...laterArgs);

export const partialRight = (fn, ...presetArgs) => 
  (...laterArgs) => fn(...laterArgs, ...presetArgs);

// 翻转参数
export const flip = fn => curry((a, b, ...rest) => fn(b, a, ...rest));

// 一元函数（只接受第一个参数）
export const unary = fn => arg => fn(arg);

// 二元函数（只接受前两个参数）
export const binary = fn => (a, b) => fn(a, b);

// 扩展参数
export const spread = fn => args => fn(...args);

// 收集参数
export const gather = fn => (...args) => fn(args);

// ========== 逻辑函数 ==========

// 逻辑运算
export const not = predicate => (...args) => !predicate(...args);
export const and = (p1, p2) => (...args) => p1(...args) && p2(...args);
export const or = (p1, p2) => (...args) => p1(...args) || p2(...args);
export const xor = (p1, p2) => (...args) => {
  const r1 = p1(...args);
  const r2 = p2(...args);
  return (r1 && !r2) || (!r1 && r2);
};

// 条件函数
export const when = curry((predicate, fn, value) => 
  predicate(value) ? fn(value) : value
);

export const unless = curry((predicate, fn, value) => 
  predicate(value) ? value : fn(value)
);

export const ifElse = curry((predicate, onTrue, onFalse, value) => 
  predicate(value) ? onTrue(value) : onFalse(value)
);

export const cond = pairs => value => {
  for (const [predicate, fn] of pairs) {
    if (predicate(value)) return fn(value);
  }
  return value;
};

// ========== 比较函数 ==========

export const equals = curry((a, b) => a === b);
export const notEquals = curry((a, b) => a !== b);
export const gt = curry((a, b) => b > a);
export const gte = curry((a, b) => b >= a);
export const lt = curry((a, b) => b < a);
export const lte = curry((a, b) => b <= a);

// 深度比较
export const deepEquals = (a, b) => {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (typeof a !== typeof b) return false;
  
  if (typeof a === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    
    if (keysA.length !== keysB.length) return false;
    
    return keysA.every(key => deepEquals(a[key], b[key]));
  }
  
  return false;
};

// ========== 数学函数 ==========

export const add = curry((a, b) => a + b);
export const subtract = curry((a, b) => a - b);
export const multiply = curry((a, b) => a * b);
export const divide = curry((a, b) => b !== 0 ? a / b : NaN);
export const modulo = curry((a, b) => a % b);
export const power = curry((exponent, base) => Math.pow(base, exponent));

export const negate = x => -x;
export const increment = add(1);
export const decrement = subtract(1);

export const max = curry((a, b) => Math.max(a, b));
export const min = curry((a, b) => Math.min(a, b));

export const clamp = curry((min, max, value) => 
  Math.max(min, Math.min(max, value))
);

// ========== 字符串函数 ==========

export const concat = curry((a, b) => a + b);
export const split = curry((separator, str) => str.split(separator));
export const join = curry((separator, arr) => arr.join(separator));
export const replace = curry((pattern, replacement, str) => 
  str.replace(pattern, replacement)
);

export const trim = str => str.trim();
export const toLowerCase = str => str.toLowerCase();
export const toUpperCase = str => str.toUpperCase();

export const startsWith = curry((prefix, str) => str.startsWith(prefix));
export const endsWith = curry((suffix, str) => str.endsWith(suffix));
export const includes = curry((substring, str) => str.includes(substring));

export const match = curry((pattern, str) => str.match(pattern));
export const test = curry((pattern, str) => pattern.test(str));

// ========== 数组函数 ==========

export const head = arr => arr[0];
export const tail = arr => arr.slice(1);
export const init = arr => arr.slice(0, -1);
export const last = arr => arr[arr.length - 1];

export const take = curry((n, arr) => arr.slice(0, n));
export const drop = curry((n, arr) => arr.slice(n));
export const takeWhile = curry((predicate, arr) => {
  const index = arr.findIndex(not(predicate));
  return index === -1 ? arr : arr.slice(0, index);
});
export const dropWhile = curry((predicate, arr) => {
  const index = arr.findIndex(not(predicate));
  return index === -1 ? [] : arr.slice(index);
});

export const nth = curry((n, arr) => n < 0 ? arr[arr.length + n] : arr[n]);

export const map = curry((fn, arr) => arr.map(fn));
export const filter = curry((predicate, arr) => arr.filter(predicate));
export const reduce = curry((fn, initial, arr) => arr.reduce(fn, initial));
export const reduceRight = curry((fn, initial, arr) => arr.reduceRight(fn, initial));

export const find = curry((predicate, arr) => arr.find(predicate));
export const findIndex = curry((predicate, arr) => arr.findIndex(predicate));
export const some = curry((predicate, arr) => arr.some(predicate));
export const every = curry((predicate, arr) => arr.every(predicate));

export const reverse = arr => [...arr].reverse();
export const sort = curry((compareFn, arr) => [...arr].sort(compareFn));

export const append = curry((value, arr) => [...arr, value]);
export const prepend = curry((value, arr) => [value, ...arr]);
export const insert = curry((index, value, arr) => [
  ...arr.slice(0, index),
  value,
  ...arr.slice(index)
]);

export const remove = curry((index, arr) => [
  ...arr.slice(0, index),
  ...arr.slice(index + 1)
]);

export const update = curry((index, value, arr) => [
  ...arr.slice(0, index),
  value,
  ...arr.slice(index + 1)
]);

export const flatten = arr => arr.flat(Infinity);
export const flatMap = curry((fn, arr) => arr.flatMap(fn));

export const unique = arr => [...new Set(arr)];
export const uniqueBy = curry((fn, arr) => {
  const seen = new Set();
  return arr.filter(item => {
    const key = fn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
});

export const intersection = curry((arr1, arr2) => 
  arr1.filter(x => arr2.includes(x))
);

export const difference = curry((arr1, arr2) => 
  arr1.filter(x => !arr2.includes(x))
);

export const union = curry((arr1, arr2) => 
  unique([...arr1, ...arr2])
);

export const zip = curry((arr1, arr2) => 
  arr1.map((val, i) => [val, arr2[i]])
);

export const zipWith = curry((fn, arr1, arr2) => 
  arr1.map((val, i) => fn(val, arr2[i]))
);

export const partition = curry((predicate, arr) => {
  const truthy = [];
  const falsy = [];
  
  arr.forEach(item => {
    (predicate(item) ? truthy : falsy).push(item);
  });
  
  return [truthy, falsy];
});

export const groupBy = curry((fn, arr) => 
  arr.reduce((groups, item) => {
    const key = fn(item);
    groups[key] = groups[key] || [];
    groups[key].push(item);
    return groups;
  }, {})
);

export const chunk = curry((size, arr) => {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
});

// ========== 对象函数 ==========

export const prop = curry((key, obj) => obj[key]);
export const props = curry((keys, obj) => keys.map(key => obj[key]));
export const path = curry((paths, obj) => 
  paths.reduce((acc, key) => acc?.[key], obj)
);

export const assoc = curry((key, value, obj) => ({ ...obj, [key]: value }));
export const dissoc = curry((key, obj) => {
  const { [key]: _, ...rest } = obj;
  return rest;
});

export const pick = curry((keys, obj) => 
  keys.reduce((acc, key) => {
    if (key in obj) acc[key] = obj[key];
    return acc;
  }, {})
);

export const omit = curry((keys, obj) => 
  Object.keys(obj).reduce((acc, key) => {
    if (!keys.includes(key)) acc[key] = obj[key];
    return acc;
  }, {})
);

export const has = curry((key, obj) => key in obj);
export const hasPath = curry((paths, obj) => path(paths, obj) !== undefined);

export const keys = obj => Object.keys(obj);
export const values = obj => Object.values(obj);
export const entries = obj => Object.entries(obj);

export const mapObject = curry((fn, obj) => 
  Object.entries(obj).reduce((acc, [key, value]) => {
    acc[key] = fn(value, key, obj);
    return acc;
  }, {})
);

export const filterObject = curry((predicate, obj) => 
  Object.entries(obj).reduce((acc, [key, value]) => {
    if (predicate(value, key, obj)) {
      acc[key] = value;
    }
    return acc;
  }, {})
);

export const merge = curry((obj1, obj2) => ({ ...obj1, ...obj2 }));
export const mergeDeep = curry((obj1, obj2) => {
  const result = { ...obj1 };
  
  for (const [key, value] of Object.entries(obj2)) {
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      result[key] = mergeDeep(result[key] || {}, value);
    } else {
      result[key] = value;
    }
  }
  
  return result;
});

// ========== 函数装饰器 ==========

// 记忆化
export const memoize = (fn, keyFn = JSON.stringify) => {
  const cache = new Map();
  
  return function(...args) {
    const key = keyFn(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
};

// 防抖
export const debounce = (fn, delay) => {
  let timeoutId;
  
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
};

// 节流
export const throttle = (fn, limit) => {
  let inThrottle;
  
  return function(...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// 一次性函数
export const once = fn => {
  let called = false;
  let result;
  
  return function(...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
};

// 延迟执行
export const delay = curry((ms, fn) => 
  (...args) => new Promise(resolve => 
    setTimeout(() => resolve(fn(...args)), ms)
  )
);

// 重试
export const retry = curry(async (times, delayMs, fn) => {
  try {
    return await fn();
  } catch (error) {
    if (times <= 1) throw error;
    await new Promise(resolve => setTimeout(resolve, delayMs));
    return retry(times - 1, delayMs, fn);
  }
});

// ========== 异步工具 ==========

// Promise 工具
export const promisify = fn => 
  (...args) => new Promise((resolve, reject) => {
    fn(...args, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });

export const parallel = async fns => 
  Promise.all(fns.map(fn => fn()));

export const sequential = async fns => {
  const results = [];
  for (const fn of fns) {
    results.push(await fn());
  }
  return results;
};

export const race = async fns => 
  Promise.race(fns.map(fn => fn()));

// ========== 类型检查 ==========

export const isNull = x => x === null;
export const isUndefined = x => x === undefined;
export const isNil = x => x == null;
export const isBoolean = x => typeof x === 'boolean';
export const isNumber = x => typeof x === 'number' && !isNaN(x);
export const isString = x => typeof x === 'string';
export const isSymbol = x => typeof x === 'symbol';
export const isObject = x => x !== null && typeof x === 'object';
export const isArray = Array.isArray;
export const isFunction = x => typeof x === 'function';
export const isDate = x => x instanceof Date;
export const isRegExp = x => x instanceof RegExp;
export const isPromise = x => x instanceof Promise;

export const isEmpty = x => {
  if (x == null) return true;
  if (isArray(x) || isString(x)) return x.length === 0;
  if (isObject(x)) return Object.keys(x).length === 0;
  return false;
};

// ========== 实用工具 ==========

// tap - 用于调试
export const tap = curry((fn, value) => {
  fn(value);
  return value;
});

// 默认值
export const defaultTo = curry((defaultValue, value) => 
  value == null ? defaultValue : value
);

// 类型转换
export const toString = x => String(x);
export const toNumber = x => Number(x);
export const toBoolean = x => Boolean(x);
export const toArray = x => isArray(x) ? x : [x];

// 范围生成
export const range = (start, end, step = 1) => {
  const result = [];
  for (let i = start; i < end; i += step) {
    result.push(i);
  }
  return result;
};

// 随机数
export const random = (min, max) => 
  Math.floor(Math.random() * (max - min + 1)) + min;

// UUID 生成
export const uuid = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};