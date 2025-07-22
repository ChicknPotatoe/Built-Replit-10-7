import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, ExternalLink } from "lucide-react";

export default function AuthSetup() {
  const currentOrigin = window.location.origin;
  const callbackUrl = `${currentOrigin}/api/callback`;
  const logoutUrl = currentOrigin;
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-stone-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl text-neutral mb-4">Auth0 Setup Instructions</h1>
          <p className="text-neutral-light font-body text-lg">
            Follow these steps to configure your Auth0 application
          </p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-2xl text-neutral flex items-center gap-2">
                <span>1. Open Auth0 Dashboard</span>
                <ExternalLink className="h-5 w-5 text-primary-dark" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-body text-neutral-light mb-4">
                Go to your Auth0 dashboard → Applications → [Your App Name] → Settings
              </p>
              <Button
                onClick={() => window.open('https://manage.auth0.com/dashboard', '_blank')}
                className="bg-primary-dark hover:bg-primary-dark/90 text-white font-body"
              >
                Open Auth0 Dashboard
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display text-2xl text-neutral">
                2. Add These Exact URLs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="font-body font-semibold text-neutral block mb-2">
                  Allowed Callback URLs:
                </label>
                <div className="flex items-center gap-2 p-3 bg-stone-100 rounded-lg border">
                  <code className="flex-1 font-mono text-sm text-neutral">
                    {callbackUrl}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(callbackUrl)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="font-body font-semibold text-neutral block mb-2">
                  Allowed Logout URLs:
                </label>
                <div className="flex items-center gap-2 p-3 bg-stone-100 rounded-lg border">
                  <code className="flex-1 font-mono text-sm text-neutral">
                    {logoutUrl}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(logoutUrl)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="font-body font-semibold text-neutral block mb-2">
                  Allowed Web Origins:
                </label>
                <div className="flex items-center gap-2 p-3 bg-stone-100 rounded-lg border">
                  <code className="flex-1 font-mono text-sm text-neutral">
                    {logoutUrl}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(logoutUrl)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display text-2xl text-neutral">
                3. Save Changes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-body text-neutral-light mb-4">
                After adding all the URLs above, scroll down and click "Save Changes" in your Auth0 dashboard.
              </p>
              <div className="p-4 bg-sage/10 border border-sage/20 rounded-lg">
                <p className="font-body text-sm text-neutral">
                  <strong>Important:</strong> Make sure to save the changes in Auth0. 
                  It may take a minute for the changes to take effect.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display text-2xl text-neutral">
                4. Test Authentication
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-body text-neutral-light mb-4">
                Once you've saved the changes in Auth0, try the login page:
              </p>
              <Button
                onClick={() => window.location.href = '/login'}
                className="bg-sage hover:bg-sage/90 text-white font-body"
              >
                Test Login Page
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-center">
          <p className="font-body text-sm text-neutral-light">
            Current environment: <strong>{currentOrigin}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}