# JavaScript 函数式编程实践

本项目展示了JavaScript中函数式编程的核心概念和实际应用。

## 核心概念

1. **纯函数** - 相同输入始终产生相同输出，无副作用
2. **不可变性** - 数据不可变，通过创建新数据来实现变化
3. **高阶函数** - 接受函数作为参数或返回函数
4. **函数组合** - 将多个函数组合成新函数
5. **柯里化** - 将多参数函数转换为单参数函数序列
6. **函数管道** - 数据流经一系列函数的处理

## 项目结构

```
src/
├── core/               # 核心概念实现
│   ├── pure-functions.js    # 纯函数示例
│   ├── immutability.js      # 不可变性实现
│   ├── higher-order.js      # 高阶函数
│   ├── composition.js       # 函数组合
│   └── currying.js          # 柯里化
├── utils/              # 工具函数库
│   └── fp-utils.js          # 函数式编程工具
├── examples/           # 实际应用示例
│   ├── shopping-cart.js     # 购物车系统
│   └── data-processing.js   # 数据处理
├── demo.js            # 演示所有功能
└── index.js           # 入口文件
```

## 运行项目

```bash
# 安装依赖
npm install

# 运行演示
npm run demo

# 运行测试
npm test
```

## 主要特性

- 展示函数式编程的核心原则
- 提供实用的工具函数
- 包含真实世界的应用案例
- 清晰的代码注释和文档