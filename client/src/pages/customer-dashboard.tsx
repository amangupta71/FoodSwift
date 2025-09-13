import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Utensils, LogOut, Search, ShoppingCart, Plus, Clock, User } from "lucide-react";
import type { Category, FoodItem, Order, OrderItem } from "@shared/schema";
import { ShoppingCartSidebar } from "../components/shopping-cart";
import { CheckoutModal } from "../components/checkout-modal";

export default function CustomerDashboard() {
  const { user, logoutMutation } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartItems, setCartItems] = useState<Array<{ id: string; name: string; price: number; quantity: number; image?: string }>>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: foodItems = [] } = useQuery<(FoodItem & { category: Category })[]>({
    queryKey: ["/api/food-items"],
  });

  const { data: customerOrders = [] } = useQuery<(Order & { orderItems: (OrderItem & { foodItem: FoodItem })[] })[]>({
    queryKey: ["/api/orders/my"],
  });

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    setLocation("/");
  };

  const filteredItems = foodItems.filter(item => {
    const matchesCategory = selectedCategory === "all" || item.categoryId === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (item: FoodItem & { category: Category }) => {
    setCartItems(prev => {
      const existingItem = prev.find(cartItem => cartItem.id === item.id);
      if (existingItem) {
        return prev.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      } else {
        return [...prev, {
          id: item.id,
          name: item.name,
          price: parseFloat(item.price),
          quantity: 1,
          image: item.image || undefined,
        }];
      }
    });
  };

  const updateQuantity = (itemId: string, change: number) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.id === itemId) {
          const newQuantity = item.quantity + change;
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const removeFromCart = (itemId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId));
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <nav className="bg-card shadow-sm border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary flex items-center">
                <Utensils className="mr-2" size={24} />
                EatIt
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setIsCartOpen(true)}
                className="relative"
                data-testid="button-open-cart"
              >
                <ShoppingCart size={20} />
                {cartCount > 0 && (
                  <Badge 
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                    data-testid="badge-cart-count"
                  >
                    {cartCount}
                  </Badge>
                )}
              </Button>
              <span className="text-muted-foreground" data-testid="text-customer-name">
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
      
      {/* Main Content with Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="menu" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger value="menu" data-testid="tab-menu">Menu</TabsTrigger>
            <TabsTrigger value="orders" data-testid="tab-orders">Order History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="menu" className="mt-8">
            {/* Hero Section */}
            <div className="gradient-bg text-white py-16 rounded-xl mb-8">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h1 className="text-4xl md:text-6xl font-bold mb-4">
                  Craving Something Delicious?
                </h1>
                <p className="text-xl md:text-2xl opacity-90 mb-8">
                  Browse our amazing menu and get food delivered to your door
                </p>
                
                {/* Search Bar */}
                <div className="max-w-md mx-auto">
                  <div className="relative">
                    <Input 
                      placeholder="Search for food..." 
                      className="w-full px-6 py-4 rounded-full text-foreground border-0 pr-14"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      data-testid="input-search-food"
                    />
                    <Button 
                      size="sm"
                      className="absolute right-2 top-2 rounded-full"
                    >
                      <Search size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Categories Filter */}
            <div className="bg-card border border-border rounded-lg p-4 mb-8">
              <div className="flex space-x-4 overflow-x-auto">
                <Button
                  variant={selectedCategory === "all" ? "default" : "secondary"}
                  onClick={() => setSelectedCategory("all")}
                  className="whitespace-nowrap"
                  data-testid="button-category-all"
                >
                  All Items
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "secondary"}
                    onClick={() => setSelectedCategory(category.id)}
                    className="whitespace-nowrap"
                    data-testid={`button-category-${category.id}`}
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            </div>
            
            {/* Menu Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <Card key={item.id} className="overflow-hidden card-hover" data-testid={`card-menu-item-${item.id}`}>
              <div className="aspect-video bg-muted">
                {item.image ? (
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Utensils className="text-muted-foreground" size={48} />
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-semibold" data-testid={`text-item-name-${item.id}`}>
                    {item.name}
                  </h3>
                  <span className="text-2xl font-bold text-primary" data-testid={`text-item-price-${item.id}`}>
                    ${parseFloat(item.price).toFixed(2)}
                  </span>
                </div>
                <p className="text-muted-foreground mb-4" data-testid={`text-item-description-${item.id}`}>
                  {item.description}
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">
                    {item.category?.name}
                  </Badge>
                  <Button 
                    onClick={() => addToCart(item)}
                    data-testid={`button-add-to-cart-${item.id}`}
                  >
                    <Plus className="mr-1" size={16} />
                    Add
                  </Button>
                </div>
              </div>
            </Card>
          ))}
          
          {filteredItems.length === 0 && (
            <div className="col-span-full text-center py-12" data-testid="text-no-items-found">
              <Utensils className="mx-auto mb-4 text-muted-foreground" size={48} />
              <h3 className="text-lg font-semibold mb-2">No items found</h3>
              <p className="text-muted-foreground">Try adjusting your search or category filter</p>
            </div>
          )}
            </div>
          </TabsContent>
          
          <TabsContent value="orders" className="mt-8">
            {/* Order History */}
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-2">Your Order History</h2>
                <p className="text-muted-foreground">Track your past orders and reorder your favorites</p>
              </div>
              
              {customerOrders.length === 0 ? (
                <div className="text-center py-12" data-testid="text-no-orders">
                  <Clock className="mx-auto mb-4 text-muted-foreground" size={48} />
                  <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
                  <p className="text-muted-foreground">Your order history will appear here once you place your first order</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {customerOrders.map((order) => (
                    <Card key={order.id} className="p-6" data-testid={`card-order-${order.id}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold" data-testid={`text-order-id-${order.id}`}>
                            Order #{order.id.slice(-8)}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">${parseFloat(order.total).toFixed(2)}</div>
                          <Badge 
                            variant={order.status === "delivered" ? "default" : order.status === "preparing" ? "secondary" : "outline"}
                            data-testid={`badge-order-status-${order.id}`}
                          >
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <h4 className="font-medium">Items:</h4>
                        {order.orderItems.map((item) => (
                          <div key={item.id} className="flex items-center justify-between text-sm">
                            <span>{item.quantity}x {item.foodItem.name}</span>
                            <span>${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-border">
                        <div className="text-sm text-muted-foreground">
                          <strong>Delivery to:</strong> {order.location}
                        </div>
                        {order.specialInstructions && (
                          <div className="text-sm text-muted-foreground mt-1">
                            <strong>Special instructions:</strong> {order.specialInstructions}
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Shopping Cart Sidebar */}
      <ShoppingCartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        total={cartTotal}
      />
      
      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        total={cartTotal}
        onOrderSuccess={() => {
          setCartItems([]);
          setIsCheckoutOpen(false);
        }}
      />
    </div>
  );
}
