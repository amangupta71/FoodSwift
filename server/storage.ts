import {
  users,
  categories,
  foodItems,
  orders,
  orderItems,
  type User,
  type InsertUser,
  type Category,
  type InsertCategory,
  type FoodItem,
  type InsertFoodItem,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Category methods
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  // Food item methods
  getFoodItems(categoryId?: string): Promise<(FoodItem & { category: Category })[]>;
  createFoodItem(foodItem: InsertFoodItem): Promise<FoodItem>;
  deleteFoodItem(id: string): Promise<void>;

  // Order methods
  createOrder(order: InsertOrder, items: Omit<InsertOrderItem, 'orderId'>[]): Promise<Order>;
  getOrders(): Promise<(Order & { customer: User; orderItems: (OrderItem & { foodItem: FoodItem })[] })[]>;
  getCustomerOrders(customerId: string): Promise<(Order & { orderItems: (OrderItem & { foodItem: FoodItem })[] })[]>;
  updateOrderStatus(id: string, status: "pending" | "preparing" | "delivered"): Promise<void>;

  // Analytics methods
  getAnalytics(): Promise<{
    totalRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
    popularItems: Array<{ item: FoodItem; totalSold: number; revenue: number }>;
    recentOrders: Array<Order & { customer: User }>;
  }>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    // Username is actually email in our system
    return this.getUserByEmail(username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(insertCategory)
      .returning();
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }

  async getFoodItems(categoryId?: string): Promise<(FoodItem & { category: Category })[]> {
    let query = db
      .select({
        id: foodItems.id,
        name: foodItems.name,
        description: foodItems.description,
        price: foodItems.price,
        categoryId: foodItems.categoryId,
        image: foodItems.image,
        createdAt: foodItems.createdAt,
        category: categories,
      })
      .from(foodItems)
      .innerJoin(categories, eq(foodItems.categoryId, categories.id))
      .orderBy(foodItems.name);

    if (categoryId) {
      query = query.where(eq(foodItems.categoryId, categoryId));
    }

    const results = await query;
    
    return results.map(result => ({
      ...result,
      category: result.category!
    }));
  }

  async createFoodItem(insertFoodItem: InsertFoodItem): Promise<FoodItem> {
    const [foodItem] = await db
      .insert(foodItems)
      .values(insertFoodItem)
      .returning();
    return foodItem;
  }

  async deleteFoodItem(id: string): Promise<void> {
    await db.delete(foodItems).where(eq(foodItems.id, id));
  }

  async createOrder(insertOrder: InsertOrder, items: Omit<InsertOrderItem, 'orderId'>[]): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values(insertOrder)
      .returning();

    // Insert order items
    const orderItemsWithOrderId = items.map(item => ({
      ...item,
      orderId: order.id,
    }));

    await db.insert(orderItems).values(orderItemsWithOrderId);

    return order;
  }

  async getOrders(): Promise<(Order & { customer: User; orderItems: (OrderItem & { foodItem: FoodItem })[] })[]> {
    const ordersWithDetails = await db
      .select({
        order: orders,
        customer: users,
      })
      .from(orders)
      .leftJoin(users, eq(orders.customerId, users.id))
      .orderBy(desc(orders.createdAt));

    // Get order items for each order
    const ordersWithItems = await Promise.all(
      ordersWithDetails.map(async (orderWithCustomer) => {
        const items = await db
          .select({
            orderItem: orderItems,
            foodItem: foodItems,
          })
          .from(orderItems)
          .leftJoin(foodItems, eq(orderItems.foodItemId, foodItems.id))
          .where(eq(orderItems.orderId, orderWithCustomer.order.id));

        return {
          ...orderWithCustomer.order,
          customer: orderWithCustomer.customer!,
          orderItems: items.map(item => ({
            ...item.orderItem,
            foodItem: item.foodItem!,
          })),
        };
      })
    );

    return ordersWithItems;
  }

  async getCustomerOrders(customerId: string): Promise<(Order & { orderItems: (OrderItem & { foodItem: FoodItem })[] })[]> {
    const customerOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.customerId, customerId))
      .orderBy(desc(orders.createdAt));

    // Get order items for each order
    const ordersWithItems = await Promise.all(
      customerOrders.map(async (order) => {
        const items = await db
          .select({
            orderItem: orderItems,
            foodItem: foodItems,
          })
          .from(orderItems)
          .leftJoin(foodItems, eq(orderItems.foodItemId, foodItems.id))
          .where(eq(orderItems.orderId, order.id));

        return {
          ...order,
          orderItems: items.map(item => ({
            ...item.orderItem,
            foodItem: item.foodItem!,
          })),
        };
      })
    );

    return ordersWithItems;
  }

  async updateOrderStatus(id: string, status: "pending" | "preparing" | "delivered"): Promise<void> {
    await db.update(orders).set({ status }).where(eq(orders.id, id));
  }

  async getAnalytics(): Promise<{
    totalRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
    popularItems: Array<{ item: FoodItem; totalSold: number; revenue: number }>;
    recentOrders: Array<Order & { customer: User }>;
  }> {
    // Get all orders with customers
    const allOrders = await db
      .select({
        order: orders,
        customer: users,
      })
      .from(orders)
      .leftJoin(users, eq(orders.customerId, users.id))
      .orderBy(desc(orders.createdAt));

    // Calculate basic metrics
    const totalRevenue = allOrders.reduce((sum, { order }) => sum + parseFloat(order.total), 0);
    const totalOrders = allOrders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Get recent orders (last 10)
    const recentOrders = allOrders.slice(0, 10).map(({ order, customer }) => ({
      ...order,
      customer: customer!,
    }));

    // Calculate popular items
    const itemSales = new Map<string, { totalSold: number; revenue: number; item: FoodItem | null }>();
    
    for (const { order } of allOrders) {
      const orderItemsData = await db
        .select({
          orderItem: orderItems,
          foodItem: foodItems,
        })
        .from(orderItems)
        .leftJoin(foodItems, eq(orderItems.foodItemId, foodItems.id))
        .where(eq(orderItems.orderId, order.id));

      for (const { orderItem, foodItem } of orderItemsData) {
        if (foodItem) {
          const current = itemSales.get(foodItem.id) || { totalSold: 0, revenue: 0, item: foodItem };
          current.totalSold += orderItem.quantity;
          current.revenue += parseFloat(orderItem.price) * orderItem.quantity;
          current.item = foodItem;
          itemSales.set(foodItem.id, current);
        }
      }
    }

    // Convert to array and sort by total sold
    const popularItems = Array.from(itemSales.values())
      .filter(item => item.item !== null)
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 10)
      .map(item => ({
        item: item.item!,
        totalSold: item.totalSold,
        revenue: item.revenue,
      }));

    return {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      popularItems,
      recentOrders,
    };
  }
}

export const storage = new DatabaseStorage();
