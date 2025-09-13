import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Utensils } from "lucide-react";

export default function LandingPage() {
  const { user } = useAuth();

  if (user) {
    if (user.role === "owner") {
      return <Redirect to="/owner-dashboard" />;
    } else {
      return <Redirect to="/customer-dashboard" />;
    }
  }

  const handleRoleSelection = (role: "customer" | "owner") => {
    const url = new URL("/auth", window.location.href);
    url.searchParams.set("role", role);
    window.location.href = url.toString();
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center">
        <Card className="bg-card rounded-3xl shadow-2xl p-8 md:p-12">
          <div className="mb-8">
            <h1 className="text-5xl md:text-7xl font-bold text-primary mb-4 flex items-center justify-center">
              <Utensils className="mr-4" size={80} />
              EatIt
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground">
              Delicious food delivered to your doorstep
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {/* Customer Option */}
            <div 
              className="bg-secondary rounded-2xl p-6 card-hover cursor-pointer"
              onClick={() => handleRoleSelection("customer")}
              data-testid="button-customer-role"
            >
              <div className="text-6xl mb-4">🍔</div>
              <h3 className="text-2xl font-semibold mb-2">I'm Hungry!</h3>
              <p className="text-muted-foreground mb-4">Browse restaurants and order food</p>
              <Button className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium">
                Order Now
              </Button>
            </div>
            
            {/* Owner Option */}
            <div 
              className="bg-secondary rounded-2xl p-6 card-hover cursor-pointer"
              onClick={() => handleRoleSelection("owner")}
              data-testid="button-owner-role"
            >
              <div className="text-6xl mb-4">👨‍🍳</div>
              <h3 className="text-2xl font-semibold mb-2">I'm a Restaurant</h3>
              <p className="text-muted-foreground mb-4">Manage your menu and orders</p>
              <Button className="bg-accent text-accent-foreground px-6 py-3 rounded-lg font-medium">
                Manage Restaurant
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
