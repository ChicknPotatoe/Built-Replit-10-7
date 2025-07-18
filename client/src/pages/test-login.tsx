import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Hammer, Star, MapPin, DollarSign } from "lucide-react";

export default function TestLogin() {
  const [selectedBuilder, setSelectedBuilder] = useState<any>(null);

  const { data: builders } = useQuery({
    queryKey: ["/api/builders"],
    queryFn: async () => {
      const response = await fetch("/api/builders?limit=10");
      return response.json();
    }
  });

  const handleLogin = () => {
    // This would normally redirect to Replit auth, but for testing we'll simulate
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <Hammer className="h-16 w-16 text-wood mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-neutral mb-2">Test Login</h1>
          <p className="text-neutral-light">
            For testing purposes, here are some builders in the system. Use the regular login to access as any user.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {builders?.slice(0, 6).map((builder: any) => (
            <Card key={builder.id} className={`cursor-pointer transition-all ${selectedBuilder?.id === builder.id ? 'ring-2 ring-primary' : ''}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{builder.businessName}</CardTitle>
                  <Badge variant={
                    builder.maturity === 'Expert' ? 'default' :
                    builder.maturity === 'Professional' ? 'secondary' :
                    'outline'
                  }>
                    {builder.maturity}
                  </Badge>
                </div>
                <CardDescription>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {builder.location}
                    </span>
                    <span className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-1" />
                      ${builder.hourlyRate}/hr
                    </span>
                    <span className="flex items-center">
                      <Star className="h-4 w-4 mr-1 text-yellow-500" />
                      {builder.rating}
                    </span>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-light mb-3">{builder.bio}</p>
                <div className="flex flex-wrap gap-1">
                  {builder.specialties.slice(0, 3).map((specialty: string) => (
                    <Badge key={specialty} variant="outline" className="text-xs">
                      {specialty}
                    </Badge>
                  ))}
                </div>
                <div className="mt-4">
                  <p className="text-xs text-neutral-light">User ID: {builder.userId}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <div className="mb-4">
            <p className="text-sm text-neutral-light mb-2">
              To test the platform, click the button below to use the regular Replit authentication:
            </p>
          </div>
          <Button onClick={handleLogin} className="bg-primary hover:bg-primary/90">
            Login with Replit Auth
          </Button>
        </div>

        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">For Development Testing:</h3>
          <p className="text-sm text-neutral-light">
            The builders shown above are real entries in the database. You can use the regular login system 
            to authenticate, and then create a builder profile or test different user scenarios.
          </p>
        </div>
      </div>
    </div>
  );
}