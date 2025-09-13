import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Utensils, LogOut, BarChart3, Tags, Sandwich, Receipt, Plus, Search, Eye, Check, Edit, Trash2 } from "lucide-react";
import type { Category, FoodItem, Order } from "@shared/schema";
import { AddCategoryModal } from "../components/add-category-modal";
import { AddFoodItemModal } from "../components/add-food-item-modal";

type ActiveSection = "overview" | "categories" | "items" | "orders";

export default function OwnerDashboard() {
  const { user, logoutMutation } = useAuth();
  const [, setLocation] = useLocation();
  const [activeSection, setActiveSection] = useState<ActiveSection>("overview");
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: foodItems = [] } = useQuery<(FoodItem & { category: Category })[]>({
    queryKey: ["/api/food-items"],
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: analytics } = useQuery<{
    totalRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
    popularItems: Array<{ item: FoodItem; totalSold: number; revenue: number }>;
    recentOrders: Array<Order & { customer: User }>;
  }>({
    queryKey: ["/api/analytics"],
  });

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    setLocation("/");
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "categories", label: "Categories", icon: Tags },
    { id: "items", label: "Food Items", icon: Sandwich },
    { id: "orders", label: "Orders", icon: Receipt },
  ];

  const stats = {
    totalOrders: orders.length,
    totalItems: foodItems.length,
    totalCategories: categories.length,
    revenue: orders.reduce((sum, order) => sum + parseFloat(order.total), 0),
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <nav className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary flex items-center">
                <Utensils className="mr-2" size={24} />
                EatIt
              </h1>
              <Badge variant="secondary" className="ml-4 bg-accent text-accent-foreground">
                Restaurant Owner
              </Badge>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-muted-foreground" data-testid="text-owner-name">
                {user?.name}
              </span>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut size={16} />
              </Button>
            </div>
          </div>
        </div>
      </nav>
      
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-card shadow-sm min-h-screen border-r border-border">
          <div className="p-6">
            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.id}
                    variant={activeSection === item.id ? "default" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => setActiveSection(item.id as ActiveSection)}
                    data-testid={`button-nav-${item.id}`}
                  >
                    <Icon className="mr-3" size={16} />
                    {item.label}
                  </Button>
                );
              })}
            </nav>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="flex-1 p-8">
          {/* Overview Section */}
          {activeSection === "overview" && (
            <div data-testid="section-overview">
              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-2">Dashboard Overview</h2>
                <p className="text-muted-foreground">Manage your restaurant's menu and track performance</p>
              </div>
              
              {/* Enhanced Analytics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">Total Revenue</p>
                      <p className="text-2xl font-bold text-green-600" data-testid="stat-total-revenue">
                        ${analytics?.totalRevenue?.toFixed(2) || stats.revenue.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-green-500 text-2xl">$</div>
                  </div>
                </Card>
                
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">Total Orders</p>
                      <p className="text-2xl font-bold" data-testid="stat-total-orders">
                        {analytics?.totalOrders || stats.totalOrders}
                      </p>
                    </div>
                    <Receipt className="text-primary" size={24} />
                  </div>
                </Card>
                
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">Avg Order Value</p>
                      <p className="text-2xl font-bold text-blue-600" data-testid="stat-avg-order-value">
                        ${analytics?.avgOrderValue?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                    <BarChart3 className="text-blue-500" size={24} />
                  </div>
                </Card>
                
                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">Menu Items</p>
                      <p className="text-2xl font-bold" data-testid="stat-total-items">
                        {stats.totalItems}
                      </p>
                    </div>
                    <Sandwich className="text-accent" size={24} />
                  </div>
                </Card>
              </div>

              {/* Popular Items and Recent Orders */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Popular Items */}
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <Sandwich className="mr-2" size={20} />
                    Popular Items
                  </h3>
                  {analytics?.popularItems && analytics.popularItems.length > 0 ? (
                    <div className="space-y-4">
                      {analytics.popularItems.slice(0, 5).map((item, index) => (
                        <div key={item.item.id} className="flex items-center justify-between" data-testid={`popular-item-${index}`}>
                          <div className="flex items-center space-x-3">
                            <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center text-xs">
                              {index + 1}
                            </Badge>
                            <div>
                              <p className="font-medium">{item.item.name}</p>
                              <p className="text-sm text-muted-foreground">{item.totalSold} sold</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-green-600">${item.revenue.toFixed(2)}</p>
                            <p className="text-xs text-muted-foreground">revenue</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Sandwich className="mx-auto mb-2" size={32} />
                      <p>No popular items data yet</p>
                    </div>
                  )}
                </Card>

                {/* Recent Orders */}
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <Receipt className="mr-2" size={20} />
                    Recent Orders
                  </h3>
                  {analytics?.recentOrders && analytics.recentOrders.length > 0 ? (
                    <div className="space-y-4">
                      {analytics.recentOrders.slice(0, 5).map((order) => (
                        <div key={order.id} className="flex items-center justify-between py-2 border-b border-muted last:border-0" data-testid={`recent-order-${order.id}`}>
                          <div>
                            <p className="font-medium">#{order.id.slice(-8)}</p>
                            <p className="text-sm text-muted-foreground">{order.customer.name}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">${parseFloat(order.total).toFixed(2)}</p>
                            <Badge 
                              variant={order.status === "delivered" ? "default" : order.status === "preparing" ? "secondary" : "outline"}
                              className="text-xs"
                            >
                              {order.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Receipt className="mx-auto mb-2" size={32} />
                      <p>No recent orders</p>
                    </div>
                  )}
                </Card>
              </div>
              
              {/* Quick Actions */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <Button 
                      className="w-full"
                      onClick={() => setActiveSection("categories")}
                      data-testid="button-quick-add-category"
                    >
                      <Plus className="mr-2" size={16} />
                      Add New Category
                    </Button>
                    <Button 
                      variant="secondary"
                      className="w-full"
                      onClick={() => setActiveSection("items")}
                      data-testid="button-quick-add-item"
                    >
                      <Plus className="mr-2" size={16} />
                      Add New Food Item
                    </Button>
                  </div>
                </Card>
                
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">Recent Orders</h3>
                  <div className="space-y-3">
                    {orders.slice(0, 3).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                        <div>
                          <p className="font-medium" data-testid={`order-customer-${order.id}`}>
                            Order #{order.id.slice(0, 8)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            ${parseFloat(order.total).toFixed(2)}
                          </p>
                        </div>
                        <Badge 
                          variant={order.status === "pending" ? "destructive" : "default"}
                          data-testid={`order-status-${order.id}`}
                        >
                          {order.status}
                        </Badge>
                      </div>
                    ))}
                    {orders.length === 0 && (
                      <p className="text-muted-foreground text-center py-4" data-testid="text-no-orders">
                        No orders yet
                      </p>
                    )}
                  </div>
                </Card>
              </div>
            </div>
          )}
          
          {/* Categories Section */}
          {activeSection === "categories" && (
            <div data-testid="section-categories">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Categories</h2>
                  <p className="text-muted-foreground">Organize your menu items</p>
                </div>
                <Button 
                  onClick={() => setShowAddCategory(true)}
                  data-testid="button-add-category"
                >
                  <Plus className="mr-2" size={16} />
                  Add Category
                </Button>
              </div>
              
              {/* Categories Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((category) => (
                  <Card key={category.id} className="p-6" data-testid={`card-category-${category.id}`}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold" data-testid={`text-category-name-${category.id}`}>
                        {category.name}
                      </h3>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit size={16} />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                    <p className="text-muted-foreground mb-4" data-testid={`text-category-description-${category.id}`}>
                      {category.description || "No description"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {foodItems.filter(item => item.categoryId === category.id).length} items
                      </span>
                      <Badge>Active</Badge>
                    </div>
                  </Card>
                ))}
                
                {categories.length === 0 && (
                  <div className="col-span-full text-center py-12" data-testid="text-no-categories">
                    <Tags className="mx-auto mb-4 text-muted-foreground" size={48} />
                    <h3 className="text-lg font-semibold mb-2">No categories yet</h3>
                    <p className="text-muted-foreground mb-4">Create your first category to organize your menu</p>
                    <Button onClick={() => setShowAddCategory(true)}>
                      <Plus className="mr-2" size={16} />
                      Add Category
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Food Items Section */}
          {activeSection === "items" && (
            <div data-testid="section-items">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Food Items</h2>
                  <p className="text-muted-foreground">Manage your menu offerings</p>
                </div>
                <Button 
                  onClick={() => setShowAddItem(true)}
                  data-testid="button-add-item"
                >
                  <Plus className="mr-2" size={16} />
                  Add Food Item
                </Button>
              </div>
              
              {/* Filter and Search */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 text-muted-foreground" size={16} />
                  <Input 
                    placeholder="Search food items..." 
                    className="pl-10"
                    data-testid="input-search-items"
                  />
                </div>
                <Select>
                  <SelectTrigger className="w-full sm:w-48" data-testid="select-category-filter">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* Food Items Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {foodItems.map((item) => (
                  <Card key={item.id} className="overflow-hidden" data-testid={`card-item-${item.id}`}>
                    <div className="aspect-video bg-muted">
                      {item.image ? (
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Sandwich className="text-muted-foreground" size={48} />
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-semibold" data-testid={`text-item-name-${item.id}`}>
                          {item.name}
                        </h3>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm">
                            <Edit size={16} />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </div>
                      <p className="text-muted-foreground mb-4" data-testid={`text-item-description-${item.id}`}>
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-primary" data-testid={`text-item-price-${item.id}`}>
                          ${parseFloat(item.price).toFixed(2)}
                        </span>
                        <Badge variant="secondary">
                          {item.category?.name}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                ))}
                
                {foodItems.length === 0 && (
                  <div className="col-span-full text-center py-12" data-testid="text-no-items">
                    <Sandwich className="mx-auto mb-4 text-muted-foreground" size={48} />
                    <h3 className="text-lg font-semibold mb-2">No food items yet</h3>
                    <p className="text-muted-foreground mb-4">Add your first food item to start building your menu</p>
                    <Button onClick={() => setShowAddItem(true)}>
                      <Plus className="mr-2" size={16} />
                      Add Food Item
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Orders Section */}
          {activeSection === "orders" && (
            <div data-testid="section-orders">
              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-2">Orders</h2>
                <p className="text-muted-foreground">Track and manage incoming orders</p>
              </div>
              
              {/* Orders Table */}
              <Card className="overflow-hidden">
                <div className="p-6 border-b border-border">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-3 text-muted-foreground" size={16} />
                      <Input 
                        placeholder="Search orders..." 
                        className="pl-10"
                        data-testid="input-search-orders"
                      />
                    </div>
                    <Select>
                      <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
                        <SelectValue placeholder="All Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="preparing">Preparing</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium">Order ID</th>
                        <th className="text-left p-4 font-medium">Customer</th>
                        <th className="text-left p-4 font-medium">Total</th>
                        <th className="text-left p-4 font-medium">Status</th>
                        <th className="text-left p-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id} className="border-b border-border" data-testid={`row-order-${order.id}`}>
                          <td className="p-4 font-mono text-sm">
                            #{order.id.slice(0, 8)}
                          </td>
                          <td className="p-4">
                            <div>
                              <div className="font-medium">{order.customerId}</div>
                              <div className="text-sm text-muted-foreground">{order.phoneNumber}</div>
                            </div>
                          </td>
                          <td className="p-4 font-semibold">
                            ${parseFloat(order.total).toFixed(2)}
                          </td>
                          <td className="p-4">
                            <Badge 
                              variant={order.status === "pending" ? "destructive" : 
                                      order.status === "preparing" ? "default" : "secondary"}
                            >
                              {order.status}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <Button variant="ghost" size="sm">
                                <Eye size={16} />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Check size={16} />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {orders.length === 0 && (
                    <div className="text-center py-12" data-testid="text-no-orders-table">
                      <Receipt className="mx-auto mb-4 text-muted-foreground" size={48} />
                      <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
                      <p className="text-muted-foreground">Orders will appear here when customers place them</p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
      
      {/* Modals */}
      <AddCategoryModal 
        isOpen={showAddCategory} 
        onClose={() => setShowAddCategory(false)} 
      />
      <AddFoodItemModal 
        isOpen={showAddItem} 
        onClose={() => setShowAddItem(false)} 
        categories={categories}
      />
    </div>
  );
}
