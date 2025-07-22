import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, Palette, Settings, Code } from "lucide-react";

export default function Auth0BrandingGuide() {
  const customCss = `
/* Built In By For - Auth0 Custom CSS */
.auth0-lock-header-logo {
  display: none !important;
}

.auth0-lock-widget {
  background: linear-gradient(135deg, #f7f5f3 0%, #f1ede8 100%) !important;
  border-radius: 12px !important;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1) !important;
}

.auth0-lock-header {
  background: transparent !important;
  border-bottom: none !important;
}

.auth0-lock-name {
  font-family: 'Playfair Display', serif !important;
  font-size: 28px !important;
  font-weight: 500 !important;
  color: #2c3e50 !important;
  text-align: center !important;
  margin-bottom: 8px !important;
}

.auth0-lock-header-welcome {
  font-family: 'Source Sans Pro', sans-serif !important;
  font-size: 16px !important;
  color: #6b7280 !important;
  text-align: center !important;
}

.auth0-lock-form {
  background: white !important;
  border-radius: 8px !important;
  padding: 24px !important;
  margin: 16px !important;
}

.auth0-lock-input-wrap {
  margin-bottom: 16px !important;
}

.auth0-lock-input {
  border: 2px solid #e5e7eb !important;
  border-radius: 8px !important;
  padding: 12px 16px !important;
  font-family: 'Source Sans Pro', sans-serif !important;
  font-size: 16px !important;
  transition: border-color 0.2s ease !important;
}

.auth0-lock-input:focus {
  border-color: #4a9ebb !important;
  outline: none !important;
  box-shadow: 0 0 0 3px rgba(74, 158, 187, 0.1) !important;
}

.auth0-lock-submit {
  background: #4a9ebb !important;
  border: none !important;
  border-radius: 8px !important;
  padding: 12px 24px !important;
  font-family: 'Source Sans Pro', sans-serif !important;
  font-size: 16px !important;
  font-weight: 500 !important;
  color: white !important;
  width: 100% !important;
  transition: background-color 0.2s ease !important;
}

.auth0-lock-submit:hover {
  background: #3a8aa5 !important;
}

.auth0-lock-alternative {
  font-family: 'Source Sans Pro', sans-serif !important;
  color: #6b7280 !important;
  text-align: center !important;
  margin: 16px 0 !important;
}

.auth0-lock-social-button {
  border: 2px solid #e5e7eb !important;
  border-radius: 8px !important;
  padding: 12px 16px !important;
  font-family: 'Source Sans Pro', sans-serif !important;
  font-size: 16px !important;
  background: white !important;
  color: #374151 !important;
  margin-bottom: 8px !important;
  transition: all 0.2s ease !important;
}

.auth0-lock-social-button:hover {
  border-color: #9ca3af !important;
  background: #f9fafb !important;
}

/* Custom logo replacement */
.auth0-lock-header::before {
  content: 'Built in by for' !important;
  font-family: 'Playfair Display', serif !important;
  font-size: 24px !important;
  font-weight: 500 !important;
  color: #2c3e50 !important;
  display: block !important;
  text-align: center !important;
  margin-bottom: 16px !important;
}

.auth0-lock-header::after {
  content: 'Welcome to your furniture marketplace' !important;
  font-family: 'Source Sans Pro', sans-serif !important;
  font-size: 14px !important;
  color: #6b7280 !important;
  display: block !important;
  text-align: center !important;
}
`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-stone-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl text-neutral mb-4">Auth0 Branding Guide</h1>
          <p className="text-neutral-light font-body text-lg">
            Customize your Auth0 login page to match your design
          </p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-2xl text-neutral flex items-center gap-2">
                <Palette className="h-6 w-6 text-primary-dark" />
                Option 1: Auth0 Universal Login Customization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-sage" />
                  <span className="font-body font-semibold">Step 1: Go to Branding Settings</span>
                </div>
                <p className="font-body text-neutral-light pl-7">
                  In your Auth0 dashboard, navigate to: <strong>Branding → Universal Login</strong>
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Code className="h-5 w-5 text-sage" />
                  <span className="font-body font-semibold">Step 2: Add Custom CSS</span>
                </div>
                <p className="font-body text-neutral-light pl-7">
                  Copy the CSS below and paste it in the "Custom CSS" section:
                </p>
                <div className="bg-stone-900 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-sm text-stone-100 whitespace-pre-wrap">
                    <code>{customCss}</code>
                  </pre>
                </div>
                <Button
                  onClick={() => copyToClipboard(customCss)}
                  variant="outline"
                  className="w-full"
                >
                  Copy Custom CSS
                </Button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ExternalLink className="h-5 w-5 text-sage" />
                  <span className="font-body font-semibold">Step 3: Open Auth0 Dashboard</span>
                </div>
                <Button
                  onClick={() => window.open('https://manage.auth0.com/dashboard', '_blank')}
                  className="bg-primary-dark hover:bg-primary-dark/90 text-white font-body"
                >
                  Open Auth0 Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display text-2xl text-neutral">
                Design Features Included
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-body font-semibold text-neutral">Typography</h4>
                  <ul className="font-body text-sm text-neutral-light space-y-1">
                    <li>• Playfair Display for headings</li>
                    <li>• Source Sans Pro for body text</li>
                    <li>• Consistent font weights</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-body font-semibold text-neutral">Colors</h4>
                  <ul className="font-body text-sm text-neutral-light space-y-1">
                    <li>• Natural stone backgrounds</li>
                    <li>• Teal accent colors</li>
                    <li>• Warm charcoal text</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-body font-semibold text-neutral">Layout</h4>
                  <ul className="font-body text-sm text-neutral-light space-y-1">
                    <li>• Rounded corners</li>
                    <li>• Subtle shadows</li>
                    <li>• Clean spacing</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-body font-semibold text-neutral">Branding</h4>
                  <ul className="font-body text-sm text-neutral-light space-y-1">
                    <li>• "Built in by for" logo text</li>
                    <li>• Welcome message</li>
                    <li>• Consistent styling</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display text-2xl text-neutral">
                Alternative: Use Custom Login Page
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-body text-neutral-light mb-4">
                If you prefer to use the custom login page we built instead of Auth0's Universal Login, 
                you can disable Universal Login in your Auth0 settings and use our custom page at <code>/login</code>.
              </p>
              <Button
                onClick={() => window.location.href = '/login'}
                className="bg-sage hover:bg-sage/90 text-white font-body"
              >
                View Custom Login Page
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 p-4 bg-sage/10 border border-sage/20 rounded-lg">
          <p className="font-body text-sm text-neutral">
            <strong>Tip:</strong> After applying the custom CSS in Auth0, test the login flow to ensure 
            everything looks perfect. You can always adjust the CSS to fine-tune the appearance.
          </p>
        </div>
      </div>
    </div>
  );
}