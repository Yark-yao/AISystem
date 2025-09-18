/**
 * 函数式编程测试用例
 * 测试各个模块的功能
 */

import { 
  add, multiply, square, capitalize, doubleArray, 
  addProperty, deepClone 
} from './core/pure-functions.js';

import { 
  arrayOperations, objectOperations, 
  ImmutableList, ImmutableMap 
} from './core/immutability.js';

import { 
  map, filter, memoize, pipe, compose, 
  processNumbers, when, ifElse 
} from './core/higher-order-functions.js';

import { 
  curry, partial, addThree, clamp, 
  replace, split, join 
} from './core/currying-partial.js';

import { 
  Maybe, Either, List, Task, 
  safe, safeDiv, safeProp 
} from './core/functors-monads.js';

// 测试工具函数
const test = (description, testFn) => {
  try {
    const result = testFn();
    if (result) {
      console.log(`✓ ${description}`);
      return true;
    } else {
      console.log(`✗ ${description} - 测试失败`);
      return false;
    }
  } catch (error) {
    console.log(`✗ ${description} - 错误: ${error.message}`);
    return false;
  }
};

const assertEqual = (actual, expected, message = '') => {
  const isEqual = JSON.stringify(actual) === JSON.stringify(expected);
  if (!isEqual) {
    console.log(`  期望: ${JSON.stringify(expected)}`);
    console.log(`  实际: ${JSON.stringify(actual)}`);
    if (message) console.log(`  ${message}`);
  }
  return isEqual;
};

const assertTrue = (condition, message = '') => {
  if (!condition && message) {
    console.log(`  ${message}`);
  }
  return condition;
};

// 运行所有测试
export const runAllTests = () => {
  console.log('🧪 运行函数式编程测试套件\n');
  
  let passedTests = 0;
  let totalTests = 0;
  
  const runTest = (description, testFn) => {
    totalTests++;
    if (test(description, testFn)) {
      passedTests++;
    }
  };
  
  // 纯函数测试
  console.log('=== 纯函数测试 ===');
  
  runTest('加法函数', () => 
    assertEqual(add(2, 3), 5)
  );
  
  runTest('乘法函数', () => 
    assertEqual(multiply(4, 5), 20)
  );
  
  runTest('平方函数', () => 
    assertEqual(square(6), 36)
  );
  
  runTest('字符串首字母大写', () => 
    assertEqual(capitalize('hello'), 'Hello')
  );
  
  runTest('数组翻倍', () => 
    assertEqual(doubleArray([1, 2, 3]), [2, 4, 6])
  );
  
  runTest('添加对象属性', () => {
    const obj = { a: 1 };
    const result = addProperty(obj, 'b', 2);
    return assertEqual(result, { a: 1, b: 2 }) && 
           assertEqual(obj, { a: 1 }); // 原对象不变
  });
  
  runTest('深度克隆', () => {
    const original = { a: { b: { c: 1 } } };
    const cloned = deepClone(original);
    cloned.a.b.c = 2;
    return assertEqual(original.a.b.c, 1) && 
           assertEqual(cloned.a.b.c, 2);
  });
  
  // 不可变性测试
  console.log('\n=== 不可变性测试 ===');
  
  runTest('不可变数组添加', () => {
    const arr = [1, 2, 3];
    const result = arrayOperations.append(arr, 4);
    return assertEqual(result, [1, 2, 3, 4]) && 
           assertEqual(arr, [1, 2, 3]);
  });
  
  runTest('不可变数组移除', () => {
    const arr = [1, 2, 3, 4];
    const result = arrayOperations.removeAt(arr, 1);
    return assertEqual(result, [1, 3, 4]);
  });
  
  runTest('不可变对象设置', () => {
    const obj = { a: 1, b: 2 };
    const result = objectOperations.set(obj, 'c', 3);
    return assertEqual(result, { a: 1, b: 2, c: 3 }) && 
           assertEqual(obj, { a: 1, b: 2 });
  });
  
  runTest('ImmutableList操作', () => {
    const list = new ImmutableList([1, 2, 3]);
    const newList = list.add(4).update(0, 10);
    return assertEqual(newList.toArray(), [10, 2, 3, 4]) && 
           assertEqual(list.toArray(), [1, 2, 3]);
  });
  
  runTest('ImmutableMap操作', () => {
    const map = new ImmutableMap({ a: 1, b: 2 });
    const newMap = map.set('c', 3).delete('a');
    return assertEqual(newMap.toObject(), { b: 2, c: 3 }) && 
           assertEqual(map.toObject(), { a: 1, b: 2 });
  });
  
  // 高阶函数测试
  console.log('\n=== 高阶函数测试 ===');
  
  runTest('map函数', () => {
    const double = map(x => x * 2);
    return assertEqual(double([1, 2, 3]), [2, 4, 6]);
  });
  
  runTest('filter函数', () => {
    const evens = filter(x => x % 2 === 0);
    return assertEqual(evens([1, 2, 3, 4]), [2, 4]);
  });
  
  runTest('memoize函数', () => {
    let callCount = 0;
    const expensiveFn = memoize((x) => {
      callCount++;
      return x * x;
    });
    
    expensiveFn(5);
    expensiveFn(5);
    expensiveFn(5);
    
    return assertEqual(callCount, 1) && 
           assertEqual(expensiveFn(5), 25);
  });
  
  runTest('pipe函数', () => {
    const pipeline = pipe(
      x => x + 1,
      x => x * 2,
      x => x.toString()
    );
    return assertEqual(pipeline(5), '12');
  });
  
  runTest('compose函数', () => {
    const composition = compose(
      x => x.toString(),
      x => x * 2,
      x => x + 1
    );
    return assertEqual(composition(5), '12');
  });
  
  runTest('processNumbers管道', () => {
    const result = processNumbers([-1, 2, -3, 4, 5]);
    return assertEqual(result, 22); // (2 + 4 + 5) * 2 = 22
  });
  
  runTest('when条件函数', () => {
    const doubleIfEven = when(x => x % 2 === 0, x => x * 2);
    return assertEqual(doubleIfEven(4), 8) && 
           assertEqual(doubleIfEven(3), 3);
  });
  
  runTest('ifElse分支函数', () => {
    const classify = ifElse(
      x => x >= 0,
      () => 'positive',
      () => 'negative'
    );
    return assertEqual(classify(5), 'positive') && 
           assertEqual(classify(-3), 'negative');
  });
  
  // 柯里化测试
  console.log('\n=== 柯里化测试 ===');
  
  runTest('curry函数', () => {
    const curriedAdd = curry((a, b, c) => a + b + c);
    return assertEqual(curriedAdd(1)(2)(3), 6) && 
           assertEqual(curriedAdd(1, 2)(3), 6) && 
           assertEqual(curriedAdd(1)(2, 3), 6);
  });
  
  runTest('partial函数', () => {
    const add10 = partial((a, b) => a + b, 10);
    return assertEqual(add10(5), 15);
  });
  
  runTest('addThree柯里化', () => {
    const add5And3 = addThree(5)(3);
    return assertEqual(add5And3(2), 10);
  });
  
  runTest('clamp柯里化', () => {
    const clamp0To10 = clamp(0)(10);
    return assertEqual(clamp0To10(-5), 0) && 
           assertEqual(clamp0To10(15), 10) && 
           assertEqual(clamp0To10(7), 7);
  });
  
  runTest('字符串处理柯里化', () => {
    const replaceSpaces = replace(' ', '-');
    const splitByComma = split(',');
    const joinWithPipe = join('|');
    
    return assertEqual(replaceSpaces('hello world'), 'hello-world') && 
           assertEqual(splitByComma('a,b,c'), ['a', 'b', 'c']) && 
           assertEqual(joinWithPipe(['x', 'y', 'z']), 'x|y|z');
  });
  
  // 函子和单子测试
  console.log('\n=== 函子和单子测试 ===');
  
  runTest('Maybe函子', () => {
    const result1 = Maybe.some(5).map(x => x * 2).getOrElse(0);
    const result2 = Maybe.none().map(x => x * 2).getOrElse(0);
    
    return assertEqual(result1, 10) && assertEqual(result2, 0);
  });
  
  runTest('Maybe链式操作', () => {
    const safeDivide = (a, b) => b === 0 ? Maybe.none() : Maybe.some(a / b);
    
    const result = Maybe.some(20)
      .flatMap(x => safeDivide(x, 4))
      .flatMap(x => safeDivide(x, 2))
      .getOrElse(0);
    
    return assertEqual(result, 2.5);
  });
  
  runTest('Either函子', () => {
    const divide = (a, b) => b === 0 
      ? Either.left('Division by zero') 
      : Either.right(a / b);
    
    const result1 = divide(10, 2).map(x => x * 3).getOrElse(0);
    const result2 = divide(10, 0).map(x => x * 3).getOrElse(0);
    
    return assertEqual(result1, 15) && assertEqual(result2, 0);
  });
  
  runTest('List函子', () => {
    const list = List.of(1, 2, 3, 4)
      .map(x => x * 2)
      .filter(x => x > 4);
    
    return assertEqual(list.toArray(), [6, 8]);
  });
  
  runTest('安全函数', () => {
    const safeParseInt = safe(parseInt);
    const safeDivision = safeDiv(10, 2);
    const safePropAccess = safeProp('name')({ name: 'Alice', age: 30 });
    
    const parseIntResult = safeParseInt('123');
    const parseIntNullResult = safeParseInt('abc');
    
    return assertTrue(parseIntResult.isSome(), 'parseInt should return Some for valid number') && 
           assertTrue(parseIntNullResult.isNone(), 'parseInt should return None for invalid input') && 
           assertTrue(safeDivision.isSome(), 'safeDivision should return Some for valid division') &&
           assertEqual(safeDivision.getOrElse(0), 5, 'safeDivision should return correct result') && 
           assertEqual(safePropAccess.getOrElse('Unknown'), 'Alice', 'safeProp should return property value');
  });
  
  // 异步测试
  console.log('\n=== 异步函数测试 ===');
  
  runTest('Task函子', async () => {
    const task = Task.of(5).map(x => x * 2);
    const result = await task.run();
    return assertEqual(result, 10);
  });
  
  runTest('Task错误处理', async () => {
    const errorTask = Task.rejected(new Error('Test error'))
      .mapError(err => `Handled: ${err.message}`)
      .fold(
        error => `Error: ${error}`,
        value => `Success: ${value}`
      );
    
    const result = await errorTask.run();
    return assertEqual(result, 'Error: Handled: Test error');
  });
  
  // 显示测试结果
  console.log(`\n📊 测试结果: ${passedTests}/${totalTests} 通过`);
  
  if (passedTests === totalTests) {
    console.log('🎉 所有测试通过！');
  } else {
    console.log(`❌ ${totalTests - passedTests} 个测试失败`);
  }
  
  return passedTests === totalTests;
};

// 如果直接运行此文件
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests();
}

export default { runAllTests };