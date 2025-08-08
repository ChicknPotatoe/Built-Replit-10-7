export default function LandingSimple() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Built In By For
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Furniture Marketplace Platform
        </p>
        <div className="space-x-4">
          <button 
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            onClick={() => window.location.href = "/login"}
          >
            Get Started
          </button>
          <button 
            className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50"
            onClick={() => window.location.href = "/builders"}
          >
            Browse Builders
          </button>
        </div>
      </div>
    </div>
  );
}