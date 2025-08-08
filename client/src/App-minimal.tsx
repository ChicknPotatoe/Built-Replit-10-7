import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Minimal QueryClient setup
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
  },
});

function MinimalApp() {
  console.log("MinimalApp is rendering");
  
  try {
    return (
      <QueryClientProvider client={queryClient}>
        <div style={{ 
          minHeight: '100vh', 
          backgroundColor: '#f3f4f6', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center' 
        }}>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ 
              fontSize: '2.25rem', 
              fontWeight: 'bold', 
              color: '#111827', 
              marginBottom: '1rem' 
            }}>
              Built In By For
            </h1>
            <p style={{ 
              fontSize: '1.125rem', 
              color: '#6b7280', 
              marginBottom: '2rem' 
            }}>
              Furniture Marketplace Platform - Debug Mode
            </p>
            <button 
              style={{
                backgroundColor: '#2563eb',
                color: 'white',
                padding: '0.75rem 1.5rem',
                borderRadius: '0.5rem',
                border: 'none',
                cursor: 'pointer'
              }}
              onClick={() => console.log("Button clicked")}
            >
              Test Button
            </button>
          </div>
        </div>
      </QueryClientProvider>
    );
  } catch (error) {
    console.error("Error in MinimalApp:", error);
    return <div>Error occurred: {String(error)}</div>;
  }
}

export default MinimalApp;