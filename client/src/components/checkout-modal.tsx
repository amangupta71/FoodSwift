import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, CreditCard, CheckCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  total: number;
  onOrderSuccess: () => void;
}

const checkoutSchema = z.object({
  location: z.string().min(10, "Please provide a complete address"),
  phoneNumber: z.string().min(10, "Please provide a valid phone number"),
  specialInstructions: z.string().optional(),
});

export function CheckoutModal({ isOpen, onClose, items, total, onOrderSuccess }: CheckoutModalProps) {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const deliveryFee = 3.99;
  const tax = total * 0.08; // 8% tax
  const finalTotal = total + deliveryFee + tax;

  const form = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      location: "",
      phoneNumber: "",
      specialInstructions: "",
    },
  });

  const placeOrderMutation = useMutation({
    mutationFn: async (data: z.infer<typeof checkoutSchema>) => {
      const orderData = {
        ...data,
        total: finalTotal.toString(),
        items: items.map(item => ({
          foodItemId: item.id,
          quantity: item.quantity,
          price: item.price.toString(),
        })),
      };
      
      const response = await apiRequest("POST", "/api/orders", orderData);
      return await response.json();
    },
    onSuccess: (order) => {
      setOrderNumber(order.id);
      setShowConfirmation(true);
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Order placed successfully!",
        description: "Your delicious food is on the way.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Order failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: z.infer<typeof checkoutSchema>) => {
    await placeOrderMutation.mutateAsync(data);
  };

  const handleClose = () => {
    if (showConfirmation) {
      onOrderSuccess();
      setShowConfirmation(false);
      form.reset();
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" data-testid="checkout-modal">
      <Card className="max-w-md w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          {!showConfirmation ? (
            <>
              {/* Checkout Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Checkout</h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleClose}
                  data-testid="button-close-checkout"
                >
                  <X size={20} />
                </Button>
              </div>
              
              {/* Delivery Information Form */}
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Address</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter your full delivery address..."
                            rows={3}
                            data-testid="input-address"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter your phone number"
                            type="tel"
                            data-testid="input-phone"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="specialInstructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Special Instructions (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Any special delivery instructions..."
                            rows={2}
                            data-testid="input-instructions"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* Order Summary */}
                  <Card className="p-4 bg-secondary">
                    <h3 className="font-semibold mb-4">Order Summary</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Items ({items.length})</span>
                        <span data-testid="summary-subtotal">${total.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery Fee</span>
                        <span data-testid="summary-delivery">${deliveryFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tax</span>
                        <span data-testid="summary-tax">${tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg border-t border-border pt-2">
                        <span>Total</span>
                        <span data-testid="summary-total">${finalTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </Card>
                  
                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={placeOrderMutation.isPending}
                      data-testid="button-place-order"
                    >
                      <CreditCard className="mr-2" size={16} />
                      {placeOrderMutation.isPending ? "Placing Order..." : "Place Order"}
                    </Button>
                    <Button 
                      type="button"
                      variant="secondary" 
                      className="w-full"
                      onClick={handleClose}
                      data-testid="button-back-to-cart"
                    >
                      Back to Cart
                    </Button>
                  </div>
                </form>
              </Form>
            </>
          ) : (
            /* Order Confirmation */
            <div className="text-center" data-testid="order-confirmation">
              <CheckCircle className="mx-auto mb-4 text-accent" size={60} />
              <h2 className="text-3xl font-bold mb-4 text-accent">Order Placed!</h2>
              <p className="text-muted-foreground mb-6">Your delicious food is on the way</p>
              
              {/* Order Details */}
              <Card className="p-4 mb-6 text-left bg-secondary">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Order Number</span>
                  <span className="font-mono text-sm" data-testid="order-number">
                    #{orderNumber.slice(0, 8)}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Estimated Delivery</span>
                  <span className="text-primary font-medium">25-35 mins</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Paid</span>
                  <span className="font-bold text-lg" data-testid="order-total">
                    ${finalTotal.toFixed(2)}
                  </span>
                </div>
              </Card>
              
              {/* Action Buttons */}
              <div className="space-y-3">
                <Button 
                  className="w-full"
                  onClick={handleClose}
                  data-testid="button-continue-shopping"
                >
                  Continue Shopping
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
