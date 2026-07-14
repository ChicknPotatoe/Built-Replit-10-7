import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-stone-100">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[80vh]">

          {/* Left Column - Sign In Card */}
          <div className="flex flex-col justify-center">
            <Card className="w-full max-w-md mx-auto shadow-xl border-stone-200">
              <CardHeader className="text-center pb-6">
                <div className="mb-4">
                  <h1 className="text-3xl font-bold text-stone-800" style={{ fontFamily: 'Playfair Display, serif' }}>
                    Built <em className="text-teal-600" style={{ fontFamily: 'Dancing Script, cursive' }}>in by for</em>
                  </h1>
                </div>
                <CardTitle className="text-2xl text-stone-800">Welcome</CardTitle>
                <CardDescription className="text-stone-600 text-base">
                  Sign in to connect with skilled furniture builders and discover unique pieces
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <Button
                  onClick={() => window.location.href = '/api/login'}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white py-6 text-lg font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Sign In / Sign Up
                </Button>

                <div className="text-center">
                  <p className="text-sm text-stone-500">
                    Secure authentication powered by Auth0
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Hero Content */}
          <div className="flex flex-col justify-center space-y-8">
            <div>
              <h2 className="text-4xl font-bold text-stone-800 mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
                Discover Exceptional Furniture
              </h2>
              <p className="text-xl text-stone-600 mb-8 leading-relaxed">
                Connect with skilled craftspeople who create beautiful, custom furniture pieces.
                From concept to completion, find the perfect builder for your vision.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-stone-800 mb-2">Browse &amp; Discover</h3>
                  <p className="text-stone-600">Find skilled builders in your area and explore their unique portfolios</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-stone-800 mb-2">Request &amp; Communicate</h3>
                  <p className="text-stone-600">Submit custom requests and collaborate directly with craftspeople</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-stone-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-stone-800 mb-2">Track &amp; Receive</h3>
                  <p className="text-stone-600">Monitor progress and receive your custom-built furniture</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
