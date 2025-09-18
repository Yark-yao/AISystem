/**
 * 柯里化和偏函数应用示例
 * 柯里化：将多参数函数转换为一系列单参数函数
 * 偏函数：固定函数的部分参数，返回接受剩余参数的新函数
 */

// ========== 柯里化基础 ==========

// 手动柯里化示例
function addManual(a) {
  return function(b) {
    return function(c) {
      return a + b + c;
    };
  };
}

// 使用箭头函数的柯里化
export const addCurried = a => b => c => a + b + c;

// 通用柯里化函数
export function curry(fn) {
  const arity = fn.length;
  
  return function curried(...args) {
    if (args.length >= arity) {
      return fn.apply(this, args);
    }
    return function(...nextArgs) {
      return curried(...args, ...nextArgs);
    };
  };
}

// 高级柯里化（支持占位符）
export const _ = Symbol('placeholder');

export function curryWithPlaceholder(fn) {
  const arity = fn.length;
  
  return function curried(...args) {
    const validArgs = args.slice(0, arity);
    const hasPlaceholder = validArgs.includes(_);
    
    if (validArgs.length >= arity && !hasPlaceholder) {
      return fn.apply(this, validArgs);
    }
    
    return function(...nextArgs) {
      const newArgs = validArgs.map(arg => 
        arg === _ && nextArgs.length > 0 ? nextArgs.shift() : arg
      );
      return curried(...newArgs, ...nextArgs);
    };
  };
}

// ========== 偏函数应用 ==========

// 基础偏函数
export function partial(fn, ...presetArgs) {
  return function(...laterArgs) {
    return fn(...presetArgs, ...laterArgs);
  };
}

// 从右边开始的偏函数
export function partialRight(fn, ...presetArgs) {
  return function(...laterArgs) {
    return fn(...laterArgs, ...presetArgs);
  };
}

// 支持占位符的偏函数
export function partialWithPlaceholder(fn, ...presetArgs) {
  return function(...laterArgs) {
    const args = presetArgs.map(arg => 
      arg === _ && laterArgs.length > 0 ? laterArgs.shift() : arg
    );
    return fn(...args, ...laterArgs);
  };
}

// ========== 柯里化的实用函数 ==========

// 数学运算
export const add = curry((a, b) => a + b);
export const subtract = curry((a, b) => a - b);
export const multiply = curry((a, b) => a * b);
export const divide = curry((a, b) => b !== 0 ? a / b : NaN);
export const power = curry((exponent, base) => Math.pow(base, exponent));

// 字符串操作
export const split = curry((separator, str) => str.split(separator));
export const replace = curry((pattern, replacement, str) => str.replace(pattern, replacement));
export const startsWith = curry((prefix, str) => str.startsWith(prefix));
export const endsWith = curry((suffix, str) => str.endsWith(suffix));
export const padStart = curry((length, char, str) => str.padStart(length, char));

// 数组操作
export const map = curry((fn, array) => array.map(fn));
export const filter = curry((predicate, array) => array.filter(predicate));
export const reduce = curry((fn, initial, array) => array.reduce(fn, initial));
export const find = curry((predicate, array) => array.find(predicate));
export const some = curry((predicate, array) => array.some(predicate));
export const every = curry((predicate, array) => array.every(predicate));
export const slice = curry((start, end, array) => array.slice(start, end));
export const sort = curry((compareFn, array) => [...array].sort(compareFn));

// 对象操作
export const prop = curry((key, obj) => obj[key]);
export const props = curry((keys, obj) => keys.map(key => obj[key]));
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

// 比较操作
export const equals = curry((a, b) => a === b);
export const gt = curry((a, b) => b > a);
export const gte = curry((a, b) => b >= a);
export const lt = curry((a, b) => b < a);
export const lte = curry((a, b) => b <= a);

// 逻辑操作
export const and = curry((a, b) => a && b);
export const or = curry((a, b) => a || b);
export const not = a => !a;

// ========== 实际应用示例 ==========

// 1. 使用柯里化创建特定功能的函数
export const double = multiply(2);
export const triple = multiply(3);
export const half = divide(2);
export const square = power(2);
export const cube = power(3);

// 2. 字符串处理管道
export const splitBySpace = split(' ');
export const splitByComma = split(',');
export const replaceSpaces = replace(/\s+/g, '_');
export const removeNumbers = replace(/\d/g, '');

// 3. 数组过滤器
export const isEven = n => n % 2 === 0;
export const isOdd = n => n % 2 !== 0;
export const isPositive = gt(0);
export const isNegative = lt(0);

export const filterEven = filter(isEven);
export const filterOdd = filter(isOdd);
export const filterPositive = filter(isPositive);

// 4. 对象访问器
export const getName = prop('name');
export const getAge = prop('age');
export const getEmail = prop('email');

// 5. 验证函数
export const hasMinLength = curry((min, str) => str.length >= min);
export const hasMaxLength = curry((max, str) => str.length <= max);
export const matches = curry((pattern, str) => pattern.test(str));
export const contains = curry((substring, str) => str.includes(substring));

// ========== 高级应用场景 ==========

// 1. 配置化的数据处理
export const createProcessor = curry((config, data) => {
  const { transformer, validator, formatter } = config;
  
  if (!validator(data)) {
    throw new Error('Validation failed');
  }
  
  const transformed = transformer(data);
  return formatter(transformed);
});

// 创建特定的处理器
const priceProcessor = createProcessor({
  validator: isPositive,
  transformer: multiply(1.1), // 加10%税
  formatter: price => `$${price.toFixed(2)}`
});

// 2. 函数组合与柯里化结合
export const compose = (...fns) => x => fns.reduceRight((acc, fn) => fn(acc), x);
export const pipe = (...fns) => x => fns.reduce((acc, fn) => fn(acc), x);

// 创建数据转换管道
export const processUserData = pipe(
  pick(['name', 'email', 'age']),
  assoc('isAdult', true),
  assoc('createdAt', new Date().toISOString())
);

// 3. 事件处理器工厂
export const createEventHandler = curry((eventType, handler, element) => {
  element.addEventListener(eventType, handler);
  return () => element.removeEventListener(eventType, handler);
});

// 创建特定类型的事件处理器
export const onClick = createEventHandler('click');
export const onSubmit = createEventHandler('submit');
export const onChange = createEventHandler('change');

// 4. API 请求构建器
export const createApiCall = curry(async (method, headers, url, data) => {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  };
  
  if (data && method !== 'GET') {
    options.body = JSON.stringify(data);
  }
  
  const response = await fetch(url, options);
  return response.json();
});

// 创建特定的 API 方法
export const apiGet = createApiCall('GET', {});
export const apiPost = createApiCall('POST', {});
export const apiPut = createApiCall('PUT', {});
export const apiDelete = createApiCall('DELETE', {});

// 5. 数据查询构建器
export const where = curry((conditions, data) => {
  return data.filter(item => {
    return Object.entries(conditions).every(([key, value]) => {
      if (typeof value === 'function') {
        return value(item[key]);
      }
      return item[key] === value;
    });
  });
});

export const orderBy = curry((key, direction, data) => {
  const multiplier = direction === 'desc' ? -1 : 1;
  return [...data].sort((a, b) => {
    if (a[key] < b[key]) return -1 * multiplier;
    if (a[key] > b[key]) return 1 * multiplier;
    return 0;
  });
});

export const limit = curry((n, data) => data.slice(0, n));

// 组合查询
export const query = pipe(
  where({ isActive: true, age: gt(18) }),
  orderBy('createdAt', 'desc'),
  limit(10)
);

// ========== 实用工具 ==========

// 函数缓存（记忆化）
export const memoize = fn => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) {
      cache.set(key, fn(...args));
    }
    return cache.get(key);
  };
};

// 延迟执行
export const delay = curry((ms, fn) => 
  (...args) => new Promise(resolve => 
    setTimeout(() => resolve(fn(...args)), ms)
  )
);

// 重试机制
export const retry = curry(async (times, delayMs, fn) => {
  try {
    return await fn();
  } catch (error) {
    if (times <= 1) throw error;
    await new Promise(resolve => setTimeout(resolve, delayMs));
    return retry(times - 1, delayMs, fn);
  }
});

// 条件执行
export const when = curry((predicate, fn, value) => 
  predicate(value) ? fn(value) : value
);

export const unless = curry((predicate, fn, value) => 
  predicate(value) ? value : fn(value)
);

// 默认值处理
export const defaultTo = curry((defaultValue, value) => 
  value == null ? defaultValue : value
);

// 路径访问
export const path = curry((paths, obj) => {
  return paths.reduce((acc, key) => acc?.[key], obj);
});

export const pathOr = curry((defaultValue, paths, obj) => {
  const result = path(paths, obj);
  return result == null ? defaultValue : result;
});