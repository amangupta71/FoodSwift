import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import { useLocation, Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Utensils } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
  role: z.enum(["customer", "owner"]),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<"customer" | "owner">("customer");

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: role,
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get("role");
    if (roleParam === "customer" || roleParam === "owner") {
      setRole(roleParam);
      // Update the form with the correct role
      registerForm.setValue("role", roleParam);
    }
  }, [registerForm]);

  // Handle redirect after all hooks have been called
  if (user) {
    if (user.role === "owner") {
      return <Redirect to="/owner-dashboard" />;
    } else {
      return <Redirect to="/customer-dashboard" />;
    }
  }

  const onLogin = async (data: z.infer<typeof loginSchema>) => {
    await loginMutation.mutateAsync({
      username: data.email, // The auth system uses username but we're using email
      password: data.password,
    });
  };

  const onRegister = async (data: z.infer<typeof registerSchema>) => {
    const { confirmPassword, ...registerData } = data;
    await registerMutation.mutateAsync({
      password: registerData.password,
      name: registerData.name,
      email: registerData.email,
      role: registerData.role,
    });
  };

  const roleInfo = {
    customer: {
      icon: "🍔",
      title: "Customer",
      description: "Browse and order food",
    },
    owner: {
      icon: "👨‍🍳",
      title: "Restaurant Owner",
      description: "Manage your restaurant",
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="min-h-screen flex">
        {/* Left Side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 gradient-bg items-center justify-center p-12">
          <div className="text-center text-white">
            <h1 className="text-6xl font-bold mb-4 flex items-center justify-center">
              <Utensils className="mr-4" size={60} />
              EatIt
            </h1>
            <p className="text-xl opacity-90">Join thousands of food lovers</p>
            <div className="mt-8 grid grid-cols-2 gap-4 max-w-md mx-auto">
              <img 
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" 
                alt="Pizza" 
                className="rounded-xl shadow-lg"
              />
              <img 
                src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" 
                alt="Burger" 
                className="rounded-xl shadow-lg"
              />
            </div>
          </div>
        </div>
        
        {/* Right Side - Auth Forms */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
          <div className="max-w-md w-full">
            {/* Back Button */}
            <Button
              variant="ghost"
              onClick={() => setLocation("/")}
              className="flex items-center text-muted-foreground hover:text-foreground mb-8"
              data-testid="button-back"
            >
              <ArrowLeft className="mr-2" size={16} />
              Back to Home
            </Button>
            
            {/* Role Indicator */}
            <Card className="mb-6 p-4 bg-muted">
              <div className="flex items-center">
                <div className="text-2xl mr-3" data-testid="text-role-icon">
                  {roleInfo[role].icon}
                </div>
                <div>
                  <div className="font-semibold" data-testid="text-role-title">
                    {roleInfo[role].title}
                  </div>
                  <div className="text-sm text-muted-foreground" data-testid="text-role-description">
                    {roleInfo[role].description}
                  </div>
                </div>
              </div>
            </Card>
            
            {/* Login Form */}
            {isLogin && (
              <div data-testid="form-login">
                <h2 className="text-3xl font-bold mb-6">Welcome Back</h2>
                
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter your email" 
                              type="email"
                              data-testid="input-email"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter your password" 
                              type="password"
                              data-testid="input-password"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={loginMutation.isPending}
                      data-testid="button-login"
                    >
                      {loginMutation.isPending ? "Signing In..." : "Sign In"}
                    </Button>
                  </form>
                </Form>
                
                <div className="mt-6 text-center">
                  <Button
                    variant="link"
                    onClick={() => setIsLogin(false)}
                    data-testid="button-show-register"
                  >
                    Don't have an account? Sign up
                  </Button>
                </div>
              </div>
            )}
            
            {/* Register Form */}
            {!isLogin && (
              <div data-testid="form-register">
                <h2 className="text-3xl font-bold mb-6">Create Account</h2>
                
                <Form {...registerForm}>
                  <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                    <FormField
                      control={registerForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter your full name"
                              data-testid="input-name"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter your email" 
                              type="email"
                              data-testid="input-register-email"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Create a password" 
                              type="password"
                              data-testid="input-register-password"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={registerForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Confirm your password" 
                              type="password"
                              data-testid="input-confirm-password"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={registerMutation.isPending}
                      data-testid="button-register"
                    >
                      {registerMutation.isPending ? "Creating Account..." : "Create Account"}
                    </Button>
                  </form>
                </Form>
                
                <div className="mt-6 text-center">
                  <Button
                    variant="link"
                    onClick={() => setIsLogin(true)}
                    data-testid="button-show-login"
                  >
                    Already have an account? Sign in
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
