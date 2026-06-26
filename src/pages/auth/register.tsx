import { useState } from "react";
import { useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const registerUser = useRegisterUser();
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerUser.mutate(
      { data: { name, email, password } },
      {
        onSuccess: (data) => {
          login(data.token, data.user);
          toast.success("Account created successfully");
          setLocation("/");
        },
        onError: () => {
          toast.error("Failed to create account. Email may already be in use.");
        }
      }
    );
  };

  return (
    <div className="flex-1 flex items-center justify-center py-24 px-4 bg-muted">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-card p-8 md:p-12 shadow-sm border"
      >
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl mb-2">Create Account</h1>
          <p className="text-muted-foreground text-sm">Join the Inner Circle</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input 
              id="name" 
              required 
              className="rounded-none bg-background h-12"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              required 
              className="rounded-none bg-background h-12"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              type="password" 
              required 
              className="rounded-none bg-background h-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full rounded-none h-12 uppercase tracking-wider font-medium"
            disabled={registerUser.isPending}
          >
            {registerUser.isPending ? "Creating account..." : "Register"}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
