/**
 * 购物车系统 - 函数式编程实践
 * 展示如何使用函数式编程原则构建一个完整的购物车系统
 */

import { 
  pipe, compose, tap, Maybe, Result 
} from '../core/composition.js';
import { 
  curry, add, multiply, reduce, map, filter, prop, assoc, pick 
} from '../core/currying.js';
import { 
  append, update, remove, updateWhere 
} from '../core/immutability.js';

// ========== 数据模型 ==========

// 产品
const createProduct = (id, name, price, stock) => ({
  id,
  name,
  price,
  stock,
  createdAt: new Date().toISOString()
});

// 购物车项
const createCartItem = (product, quantity) => ({
  productId: product.id,
  productName: product.name,
  price: product.price,
  quantity,
  addedAt: new Date().toISOString()
});

// 购物车
const createCart = (userId) => ({
  id: generateCartId(),
  userId,
  items: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

// 订单
const createOrder = (cart, shippingInfo, paymentInfo) => ({
  id: generateOrderId(),
  userId: cart.userId,
  items: cart.items,
  subtotal: calculateSubtotal(cart.items),
  tax: 0,
  shipping: 0,
  total: 0,
  shippingInfo,
  paymentInfo,
  status: 'pending',
  createdAt: new Date().toISOString()
});

// ========== 辅助函数 ==========

const generateCartId = () => `cart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
const generateOrderId = () => `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// ========== 验证函数 ==========

const validateProduct = product => {
  if (!product) return Result.error('Product not found');
  if (product.stock <= 0) return Result.error('Product out of stock');
  return Result.ok(product);
};

const validateQuantity = curry((quantity, product) => {
  if (quantity <= 0) return Result.error('Quantity must be positive');
  if (quantity > product.stock) return Result.error('Insufficient stock');
  return Result.ok(product);
});

const validateCartItem = item => {
  if (!item) return Result.error('Cart item not found');
  if (item.quantity <= 0) return Result.error('Invalid quantity');
  return Result.ok(item);
};

// ========== 价格计算函数 ==========

// 计算单项小计
const calculateItemSubtotal = item => item.price * item.quantity;

// 计算购物车小计
const calculateSubtotal = pipe(
  map(calculateItemSubtotal),
  reduce(add, 0)
);

// 计算折扣
const calculateDiscount = curry((discountRate, subtotal) => 
  subtotal * discountRate
);

// 计算税费
const calculateTax = curry((taxRate, amount) => 
  amount * taxRate
);

// 计算运费
const calculateShipping = curry((shippingRates, weight, distance) => {
  const baseRate = shippingRates.base || 5;
  const perKg = shippingRates.perKg || 0.5;
  const perKm = shippingRates.perKm || 0.1;
  
  return baseRate + (weight * perKg) + (distance * perKm);
});

// 计算总价
const calculateTotal = ({ subtotal, discount, tax, shipping }) =>
  subtotal - discount + tax + shipping;

// ========== 购物车操作 ==========

// 添加商品到购物车
export const addToCart = curry((product, quantity, cart) => {
  const validation = pipe(
    validateProduct,
    result => result.flatMap(validateQuantity(quantity))
  )(product);
  
  if (validation.isError()) {
    return Result.error(validation.error);
  }
  
  const existingItemIndex = cart.items.findIndex(
    item => item.productId === product.id
  );
  
  const updatedCart = existingItemIndex >= 0
    ? assoc('items', 
        update(cart.items, existingItemIndex, item => ({
          ...item,
          quantity: item.quantity + quantity
        })), 
        cart)
    : assoc('items', 
        append(cart.items, createCartItem(product, quantity)), 
        cart);
  
  return Result.ok(assoc('updatedAt', new Date().toISOString(), updatedCart));
});

// 从购物车移除商品
export const removeFromCart = curry((productId, cart) => {
  const itemIndex = cart.items.findIndex(item => item.productId === productId);
  
  if (itemIndex < 0) {
    return Result.error('Product not in cart');
  }
  
  const updatedCart = pipe(
    assoc('items', remove(cart.items, itemIndex)),
    assoc('updatedAt', new Date().toISOString())
  )(cart);
  
  return Result.ok(updatedCart);
});

// 更新购物车商品数量
export const updateCartItemQuantity = curry((productId, quantity, cart) => {
  if (quantity <= 0) {
    return removeFromCart(productId, cart);
  }
  
  const itemIndex = cart.items.findIndex(item => item.productId === productId);
  
  if (itemIndex < 0) {
    return Result.error('Product not in cart');
  }
  
  const updatedCart = pipe(
    assoc('items', update(cart.items, itemIndex, assoc('quantity', quantity))),
    assoc('updatedAt', new Date().toISOString())
  )(cart);
  
  return Result.ok(updatedCart);
});

// 清空购物车
export const clearCart = cart => Result.ok(pipe(
  assoc('items', []),
  assoc('updatedAt', new Date().toISOString())
)(cart));

// ========== 购物车查询 ==========

// 获取购物车商品数量
export const getCartItemCount = pipe(
  prop('items'),
  map(prop('quantity')),
  reduce(add, 0)
);

// 获取购物车商品种类数
export const getCartProductCount = pipe(
  prop('items'),
  prop('length')
);

// 查找购物车中的商品
export const findCartItem = curry((productId, cart) =>
  Maybe.of(cart.items.find(item => item.productId === productId))
);

// 检查购物车是否为空
export const isCartEmpty = pipe(
  prop('items'),
  prop('length'),
  equals => equals === 0
);

// ========== 订单处理 ==========

// 创建订单处理管道
export const processOrder = curry((config, cart) => {
  const { taxRate, discountRate, shippingRates, shippingInfo, paymentInfo } = config;
  
  if (isCartEmpty(cart)) {
    return Result.error('Cart is empty');
  }
  
  const subtotal = calculateSubtotal(cart.items);
  const discount = calculateDiscount(discountRate, subtotal);
  const afterDiscount = subtotal - discount;
  const tax = calculateTax(taxRate, afterDiscount);
  const shipping = calculateShipping(shippingRates, 5, 10); // 示例：5kg, 10km
  
  const order = pipe(
    createOrder,
    assoc('subtotal', subtotal),
    assoc('discount', discount),
    assoc('tax', tax),
    assoc('shipping', shipping),
    assoc('total', calculateTotal({ subtotal, discount, tax, shipping }))
  )(cart, shippingInfo, paymentInfo);
  
  return Result.ok(order);
});

// ========== 优惠券系统 ==========

// 优惠券类型
const CouponType = {
  PERCENTAGE: 'percentage',
  FIXED: 'fixed',
  BUY_X_GET_Y: 'buy_x_get_y',
  FREE_SHIPPING: 'free_shipping'
};

// 创建优惠券
const createCoupon = (code, type, value, minPurchase = 0, expiresAt = null) => ({
  code,
  type,
  value,
  minPurchase,
  expiresAt,
  usedCount: 0,
  maxUses: null,
  createdAt: new Date().toISOString()
});

// 验证优惠券
const validateCoupon = curry((coupon, subtotal) => {
  if (!coupon) return Result.error('Coupon not found');
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return Result.error('Coupon expired');
  }
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    return Result.error('Coupon usage limit reached');
  }
  if (subtotal < coupon.minPurchase) {
    return Result.error(`Minimum purchase of $${coupon.minPurchase} required`);
  }
  return Result.ok(coupon);
});

// 应用优惠券
export const applyCoupon = curry((coupon, cart) => {
  const subtotal = calculateSubtotal(cart.items);
  const validation = validateCoupon(coupon, subtotal);
  
  if (validation.isError()) {
    return validation;
  }
  
  let discount = 0;
  
  switch (coupon.type) {
    case CouponType.PERCENTAGE:
      discount = subtotal * (coupon.value / 100);
      break;
    case CouponType.FIXED:
      discount = Math.min(coupon.value, subtotal);
      break;
    case CouponType.BUY_X_GET_Y:
      // 实现买X送Y逻辑
      discount = calculateBuyXGetYDiscount(cart.items, coupon.value);
      break;
    case CouponType.FREE_SHIPPING:
      discount = 0; // 运费折扣在订单处理时应用
      break;
  }
  
  return Result.ok({
    ...cart,
    appliedCoupon: coupon.code,
    discount
  });
});

// 计算买X送Y折扣
const calculateBuyXGetYDiscount = (items, config) => {
  const { buyQuantity, getQuantity } = config;
  
  return items.reduce((total, item) => {
    const sets = Math.floor(item.quantity / (buyQuantity + getQuantity));
    const freeItems = sets * getQuantity;
    return total + (freeItems * item.price);
  }, 0);
};

// ========== 库存管理 ==========

// 检查库存
export const checkStock = curry((products, cart) => {
  const stockIssues = cart.items
    .map(item => {
      const product = products.find(p => p.id === item.productId);
      if (!product) return `Product ${item.productId} not found`;
      if (product.stock < item.quantity) {
        return `Insufficient stock for ${product.name}: ${product.stock} available`;
      }
      return null;
    })
    .filter(issue => issue !== null);
  
  return stockIssues.length > 0 
    ? Result.error(stockIssues) 
    : Result.ok(cart);
});

// 预留库存
export const reserveStock = curry((products, cart) => {
  const updatedProducts = products.map(product => {
    const cartItem = cart.items.find(item => item.productId === product.id);
    if (!cartItem) return product;
    
    return assoc('stock', product.stock - cartItem.quantity, product);
  });
  
  return Result.ok(updatedProducts);
});

// ========== 推荐系统 ==========

// 基于购物车推荐相关商品
export const recommendProducts = curry((products, cart) => {
  const cartProductIds = cart.items.map(item => item.productId);
  
  // 简单的推荐逻辑：推荐同类别但不在购物车中的商品
  return products
    .filter(product => !cartProductIds.includes(product.id))
    .slice(0, 5); // 最多推荐5个商品
});

// ========== 使用示例 ==========

// 示例数据
const sampleProducts = [
  createProduct('p1', 'JavaScript Book', 29.99, 50),
  createProduct('p2', 'TypeScript Course', 79.99, 100),
  createProduct('p3', 'React Framework', 0, 25),
  createProduct('p4', 'Node.js Guide', 39.99, 0)
];

const sampleCoupons = [
  createCoupon('SAVE10', CouponType.PERCENTAGE, 10, 50),
  createCoupon('FLAT20', CouponType.FIXED, 20, 100),
  createCoupon('BUY2GET1', CouponType.BUY_X_GET_Y, { buyQuantity: 2, getQuantity: 1 })
];

// 创建购物车实例
export const createShoppingCartSystem = () => {
  let products = [...sampleProducts];
  let coupons = [...sampleCoupons];
  
  return {
    // 产品管理
    getProducts: () => products,
    getProduct: (id) => Maybe.of(products.find(p => p.id === id)),
    
    // 优惠券管理
    getCoupons: () => coupons,
    getCoupon: (code) => Maybe.of(coupons.find(c => c.code === code)),
    
    // 购物车操作
    createCart: (userId) => createCart(userId),
    
    // 订单配置
    orderConfig: {
      taxRate: 0.08, // 8% 税率
      discountRate: 0,
      shippingRates: {
        base: 5,
        perKg: 0.5,
        perKm: 0.1
      }
    }
  };
};