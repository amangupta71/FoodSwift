import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertCategorySchema, insertFoodItemSchema, insertOrderSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);

  // Categories routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "owner") {
      return res.status(403).json({ message: "Only owners can create categories" });
    }

    try {
      const validatedData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(validatedData);
      res.status(201).json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid category data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  app.delete("/api/categories/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "owner") {
      return res.status(403).json({ message: "Only owners can delete categories" });
    }

    try {
      await storage.deleteCategory(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Food items routes
  app.get("/api/food-items", async (req, res) => {
    try {
      const categoryId = req.query.categoryId as string;
      const foodItems = await storage.getFoodItems(categoryId);
      res.json(foodItems);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch food items" });
    }
  });

  app.post("/api/food-items", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "owner") {
      return res.status(403).json({ message: "Only owners can create food items" });
    }

    try {
      const validatedData = insertFoodItemSchema.parse(req.body);
      const foodItem = await storage.createFoodItem(validatedData);
      res.status(201).json(foodItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid food item data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create food item" });
    }
  });

  app.delete("/api/food-items/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "owner") {
      return res.status(403).json({ message: "Only owners can delete food items" });
    }

    try {
      await storage.deleteFoodItem(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete food item" });
    }
  });

  // Orders routes
  app.post("/api/orders", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "customer") {
      return res.status(403).json({ message: "Only customers can place orders" });
    }

    try {
      const orderSchema = insertOrderSchema.extend({
        items: z.array(z.object({
          foodItemId: z.string(),
          quantity: z.number().min(1),
          price: z.string(),
        })),
      });

      const validatedData = orderSchema.parse(req.body);
      const { items, ...orderData } = validatedData;

      const order = await storage.createOrder(
        { ...orderData, customerId: req.user!.id },
        items.map(item => ({ ...item, orderId: "" })) // orderId will be set in storage
      );

      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid order data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get("/api/orders", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "owner") {
      return res.status(403).json({ message: "Only owners can view all orders" });
    }

    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/my", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "customer") {
      return res.status(403).json({ message: "Only customers can view their orders" });
    }

    try {
      const orders = await storage.getCustomerOrders(req.user!.id);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch customer orders" });
    }
  });

  app.patch("/api/orders/:id/status", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "owner") {
      return res.status(403).json({ message: "Only owners can update order status" });
    }

    try {
      const { status } = req.body;
      if (!["pending", "preparing", "delivered"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      await storage.updateOrderStatus(req.params.id, status);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  app.get("/api/analytics", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "owner") {
      return res.status(403).json({ message: "Only owners can view analytics" });
    }

    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
