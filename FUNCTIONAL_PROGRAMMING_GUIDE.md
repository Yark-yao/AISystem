# JavaScript 函数式编程实践指南

## 项目概述

这是一个完整的JavaScript函数式编程实践项目，包含了函数式编程的核心概念、实用工具库和实际应用案例。

## 核心概念实现

### 1. 纯函数 (Pure Functions) - `src/core/pure-functions.js`
- **定义**: 相同输入始终产生相同输出，无副作用
- **示例**: 数学运算、字符串处理、数组操作
- **优势**: 可测试性、可预测性、易于推理

### 2. 不可变性 (Immutability) - `src/core/immutability.js`
- **定义**: 数据一旦创建就不能被修改
- **实现**: 不可变数组操作、不可变对象更新、不可变数据结构
- **工具**: ImmutableSet、ImmutableMap、深拷贝、深冻结
- **应用**: 状态管理、历史记录系统

### 3. 高阶函数 (Higher-Order Functions) - `src/core/higher-order.js`
- **定义**: 接受函数作为参数或返回函数
- **实现**: map、filter、reduce、memoize、debounce、throttle
- **模式**: 函数装饰器、中间件系统
- **应用**: 数据转换、性能优化、事件处理

### 4. 函数组合 (Function Composition) - `src/core/composition.js`
- **定义**: 将多个简单函数组合成复杂函数
- **实现**: compose、pipe、异步组合
- **高级**: Maybe、Result类型处理
- **应用**: 数据管道、错误处理、验证流程

### 5. 柯里化 (Currying) - `src/core/currying.js`
- **定义**: 将多参数函数转换为单参数函数序列
- **实现**: curry、partial、占位符支持
- **工具**: 预配置函数、参数翻转、路径访问
- **应用**: API构建、数据查询、配置化处理

## 工具库 - `src/utils/fp-utils.js`

提供了完整的函数式编程工具集：
- **核心函数**: identity、constant、compose、pipe
- **逻辑函数**: and、or、not、when、unless、ifElse
- **数学函数**: add、multiply、clamp等
- **字符串函数**: split、join、trim等
- **数组函数**: map、filter、reduce、unique、groupBy等
- **对象函数**: prop、path、pick、omit、merge等
- **装饰器**: memoize、debounce、throttle、once
- **异步工具**: promisify、parallel、sequential
- **类型检查**: isArray、isFunction、isEmpty等

## 实际应用案例

### 1. 购物车系统 - `src/examples/shopping-cart.js`
展示了如何使用函数式编程构建完整的电商功能：
- 纯函数实现业务逻辑
- 不可变状态管理
- 组合验证流程
- 柯里化配置处理
- 优惠券系统
- 库存管理

### 2. 数据处理 - `src/examples/data-processing.js`
展示了函数式编程在数据分析中的应用：
- CSV解析器
- 数据验证和清洗
- 统计分析函数
- ETL管道
- 报表生成器
- 日志分析

## 使用方法

### 安装和运行
```bash
# 安装依赖
npm install

# 运行演示
npm run demo

# 运行测试
npm test

# 启动项目
npm start
```

### 导入使用
```javascript
// 导入特定函数
import { pipe, compose, curry } from './src/index.js';

// 导入整个工具库
import * as FP from './src/utils/fp-utils.js';

// 使用示例
const processData = FP.pipe(
  FP.map(x => x * 2),
  FP.filter(x => x > 5),
  FP.reduce(FP.add, 0)
);
```

## 最佳实践

1. **优先使用纯函数**
   - 将副作用隔离在程序边界
   - 核心逻辑保持纯净

2. **保持数据不可变**
   - 使用扩展运算符创建新对象/数组
   - 避免直接修改原数据

3. **组合小函数**
   - 每个函数只做一件事
   - 通过组合构建复杂功能

4. **利用柯里化**
   - 创建可复用的特化函数
   - 构建配置化的处理流程

5. **错误处理**
   - 使用 Maybe/Result 类型
   - 将错误作为数据流的一部分

## 性能考虑

1. **记忆化**: 对计算密集型纯函数使用memoize
2. **惰性求值**: 必要时才计算，避免不必要的计算
3. **批处理**: 合并多个操作，减少中间数据创建
4. **结构共享**: 在不可变数据结构中复用未改变的部分

## 进阶主题

1. **Monad模式**: Maybe、Result、IO等
2. **函数式响应式编程**: 处理异步数据流
3. **代数数据类型**: Sum类型、Product类型
4. **范畴论概念**: Functor、Applicative、Monad

## 参考资源

- [MDN - 函数式编程](https://developer.mozilla.org/zh-CN/docs/Glossary/Functional_programming)
- [JavaScript函数式编程指南](https://llh911001.gitbooks.io/mostly-adequate-guide-chinese/content/)
- [Ramda.js](https://ramdajs.com/) - 函数式编程库
- [Fantasy Land规范](https://github.com/fantasyland/fantasy-land)

## 总结

函数式编程不仅是一种编程范式，更是一种思维方式。通过本项目的实践，您可以：
- 写出更可预测、可测试的代码
- 构建更模块化、可组合的系统
- 更好地处理复杂的数据转换
- 减少bug，提高代码质量

继续探索函数式编程的世界，让代码更优雅、更强大！