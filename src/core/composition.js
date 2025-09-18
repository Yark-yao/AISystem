/**
 * 函数组合和管道示例
 * 函数组合是函数式编程的核心概念之一
 * 它允许我们将多个简单函数组合成复杂函数
 */

// ========== 基础组合函数 ==========

// compose - 从右到左执行函数
export function compose(...fns) {
  return function(value) {
    return fns.reduceRight((acc, fn) => fn(acc), value);
  };
}

// pipe - 从左到右执行函数
export function pipe(...fns) {
  return function(value) {
    return fns.reduce((acc, fn) => fn(acc), value);
  };
}

// 异步版本的 pipe
export function pipeAsync(...fns) {
  return async function(value) {
    let result = value;
    for (const fn of fns) {
      result = await fn(result);
    }
    return result;
  };
}

// 异步版本的 compose
export function composeAsync(...fns) {
  return pipeAsync(...fns.reverse());
}

// ========== 组合工具函数 ==========

// tap - 执行副作用但返回原值（用于调试）
export function tap(fn) {
  return function(value) {
    fn(value);
    return value;
  };
}

// 条件组合
export function pipeIf(condition, ...fns) {
  const pipeline = pipe(...fns);
  return function(value) {
    return condition(value) ? pipeline(value) : value;
  };
}

// 分支组合
export function branch(predicate, onTrue, onFalse) {
  return function(value) {
    return predicate(value) ? onTrue(value) : onFalse(value);
  };
}

// 并行组合 - 将值传递给多个函数并收集结果
export function fanout(...fns) {
  return function(value) {
    return fns.map(fn => fn(value));
  };
}

// 收敛组合 - 将多个函数的结果合并
export function converge(mergeFn, ...fns) {
  return function(value) {
    const results = fns.map(fn => fn(value));
    return mergeFn(...results);
  };
}

// ========== 实用组合示例 ==========

// 数据转换管道示例
const trim = str => str.trim();
const toLowerCase = str => str.toLowerCase();
const split = delimiter => str => str.split(delimiter);
const filter = predicate => arr => arr.filter(predicate);
const map = fn => arr => arr.map(fn);
const join = delimiter => arr => arr.join(delimiter);

// 创建一个处理字符串的管道
export const processWords = pipe(
  trim,
  toLowerCase,
  split(' '),
  filter(word => word.length > 0),
  map(word => word.charAt(0).toUpperCase() + word.slice(1)),
  join(' ')
);

// 数学运算组合
const add = a => b => a + b;
const multiply = a => b => a * b;
const subtract = a => b => b - a;
const divide = a => b => b / a;

// 计算折扣价格的管道
export const calculateDiscountPrice = (discountPercent) => pipe(
  multiply(1 - discountPercent / 100),
  Math.round
);

// ========== 高级组合模式 ==========

// Kleisli 组合 - 用于组合返回包装值的函数
export function composeK(wrapper) {
  return function(...fns) {
    return function(value) {
      return fns.reduceRight((acc, fn) => {
        return wrapper.chain ? wrapper.chain(acc, fn) : acc.flatMap(fn);
      }, wrapper.of(value));
    };
  };
}

// Maybe 类型的实现
export class Maybe {
  constructor(value) {
    this.value = value;
  }
  
  static of(value) {
    return new Maybe(value);
  }
  
  isNothing() {
    return this.value === null || this.value === undefined;
  }
  
  map(fn) {
    return this.isNothing() ? this : Maybe.of(fn(this.value));
  }
  
  flatMap(fn) {
    return this.isNothing() ? this : fn(this.value);
  }
  
  getOrElse(defaultValue) {
    return this.isNothing() ? defaultValue : this.value;
  }
}

// Result 类型的实现（用于错误处理）
export class Result {
  constructor(value, error = null) {
    this.value = value;
    this.error = error;
  }
  
  static ok(value) {
    return new Result(value, null);
  }
  
  static error(error) {
    return new Result(null, error);
  }
  
  isOk() {
    return this.error === null;
  }
  
  isError() {
    return this.error !== null;
  }
  
  map(fn) {
    return this.isOk() ? Result.ok(fn(this.value)) : this;
  }
  
  flatMap(fn) {
    return this.isOk() ? fn(this.value) : this;
  }
  
  mapError(fn) {
    return this.isError() ? Result.error(fn(this.error)) : this;
  }
  
  getOrElse(defaultValue) {
    return this.isOk() ? this.value : defaultValue;
  }
}

// ========== 实际应用示例 ==========

// 用户数据处理管道
const validateEmail = email => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email) ? Result.ok(email) : Result.error('Invalid email');
};

const normalizeEmail = email => Result.ok(email.toLowerCase().trim());

const checkEmailExists = async email => {
  // 模拟异步检查
  await new Promise(resolve => setTimeout(resolve, 100));
  const exists = ['admin@example.com', 'user@example.com'].includes(email);
  return exists ? Result.error('Email already exists') : Result.ok(email);
};

export const processEmail = pipe(
  validateEmail,
  result => result.flatMap(normalizeEmail)
);

// 数据解析和转换管道
const parseJSON = str => {
  try {
    return Result.ok(JSON.parse(str));
  } catch (e) {
    return Result.error(`Parse error: ${e.message}`);
  }
};

const extractField = field => obj => 
  obj.hasOwnProperty(field) 
    ? Result.ok(obj[field]) 
    : Result.error(`Field '${field}' not found`);

const transformData = transformer => data => {
  try {
    return Result.ok(transformer(data));
  } catch (e) {
    return Result.error(`Transform error: ${e.message}`);
  }
};

// 创建数据处理管道
export const createDataPipeline = (field, transformer) => pipe(
  parseJSON,
  result => result.flatMap(extractField(field)),
  result => result.flatMap(transformData(transformer))
);

// ========== 组合器工厂 ==========

// 创建可配置的管道
export function createPipeline() {
  let steps = [];
  
  const pipeline = {
    add(fn) {
      steps.push(fn);
      return pipeline;
    },
    
    addIf(condition, fn) {
      steps.push(value => condition(value) ? fn(value) : value);
      return pipeline;
    },
    
    tap(fn) {
      steps.push(tap(fn));
      return pipeline;
    },
    
    execute(value) {
      return pipe(...steps)(value);
    },
    
    async executeAsync(value) {
      return pipeAsync(...steps)(value);
    },
    
    reset() {
      steps = [];
      return pipeline;
    }
  };
  
  return pipeline;
}

// 创建中间件管道
export function createMiddlewarePipeline() {
  const middlewares = [];
  
  return {
    use(middleware) {
      middlewares.push(middleware);
    },
    
    async execute(context) {
      let index = 0;
      
      const next = async () => {
        if (index >= middlewares.length) return;
        const middleware = middlewares[index++];
        await middleware(context, next);
      };
      
      await next();
      return context;
    }
  };
}

// ========== 函数组合的实际案例 ==========

// 表单验证组合
const isRequired = value => value ? Result.ok(value) : Result.error('Required');
const minLength = min => value => 
  value.length >= min ? Result.ok(value) : Result.error(`Min length: ${min}`);
const maxLength = max => value => 
  value.length <= max ? Result.ok(value) : Result.error(`Max length: ${max}`);
const matchPattern = (pattern, message) => value =>
  pattern.test(value) ? Result.ok(value) : Result.error(message);

// 组合验证规则
export const validateUsername = pipe(
  isRequired,
  result => result.flatMap(minLength(3)),
  result => result.flatMap(maxLength(20)),
  result => result.flatMap(matchPattern(/^[a-zA-Z0-9_]+$/, 'Only alphanumeric and underscore'))
);

// 数据格式化组合
const formatCurrency = amount => `$${amount.toFixed(2)}`;
const addCommas = str => str.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const formatMoney = pipe(
  formatCurrency,
  addCommas
);

// 日志增强组合
export const withLogging = (name) => (fn) => {
  return function(...args) {
    console.log(`[${name}] Called with:`, args);
    const result = fn.apply(this, args);
    console.log(`[${name}] Returned:`, result);
    return result;
  };
};

export const withTiming = (fn) => {
  return function(...args) {
    const start = performance.now();
    const result = fn.apply(this, args);
    const duration = performance.now() - start;
    console.log(`Execution time: ${duration.toFixed(2)}ms`);
    return result;
  };
};

// 组合装饰器
export const enhance = compose(
  withLogging('Calculator'),
  withTiming
);