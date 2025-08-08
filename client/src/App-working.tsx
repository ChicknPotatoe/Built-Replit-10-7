import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
          fontFamily: "'Playfair Display', serif"
        }}>
          {/* Header */}
          <header style={{
            background: 'white',
            borderBottom: '1px solid #e2e8f0',
            padding: '1rem 0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{ 
              maxWidth: '1200px', 
              margin: '0 auto', 
              padding: '0 2rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <h1 style={{ 
                fontSize: '2rem', 
                color: '#1e40af',
                margin: 0,
                fontWeight: '600'
              }}>
                Built In By For
              </h1>
              <nav style={{ display: 'flex', gap: '2rem' }}>
                <a href="/builders" style={{ color: '#4b5563', textDecoration: 'none' }}>Browse Builders</a>
                <a href="/marketplace/browse" style={{ color: '#4b5563', textDecoration: 'none' }}>Browse Already Built</a>
                <a href="/create-order" style={{ color: '#4b5563', textDecoration: 'none' }}>Get It Built</a>
              </nav>
            </div>
          </header>

          {/* Hero Section */}
          <main style={{ padding: '4rem 2rem' }}>
            <div style={{ 
              maxWidth: '1200px', 
              margin: '0 auto',
              textAlign: 'center'
            }}>
              <h2 style={{
                fontSize: '3.5rem',
                color: '#1e40af',
                marginBottom: '1.5rem',
                fontWeight: '400'
              }}>
                Custom Furniture, <em style={{ color: '#059669' }}>Built by Local Craftspeople</em>
              </h2>
              
              <p style={{
                fontSize: '1.25rem',
                color: '#6b7280',
                marginBottom: '3rem',
                maxWidth: '600px',
                margin: '0 auto 3rem'
              }}>
                Connect with verified local furniture builders to create custom pieces, 
                or browse already-built furniture from talented craftspeople in your area.
              </p>

              {/* CTA Buttons */}
              <div style={{ 
                display: 'flex', 
                gap: '1.5rem', 
                justifyContent: 'center',
                flexWrap: 'wrap',
                marginBottom: '4rem'
              }}>
                <button 
                  onClick={() => window.location.href = '/builders'}
                  style={{
                    background: '#1e40af',
                    color: 'white',
                    padding: '1rem 2rem',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1.1rem',
                    cursor: 'pointer',
                    fontWeight: '500',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => (e.target as HTMLButtonElement).style.background = '#1d4ed8'}
                  onMouseOut={(e) => (e.target as HTMLButtonElement).style.background = '#1e40af'}
                >
                  Find Builders
                </button>
                
                <button 
                  onClick={() => window.location.href = '/marketplace/browse'}
                  style={{
                    background: '#059669',
                    color: 'white',
                    padding: '1rem 2rem',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1.1rem',
                    cursor: 'pointer',
                    fontWeight: '500',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => (e.target as HTMLButtonElement).style.background = '#047857'}
                  onMouseOut={(e) => (e.target as HTMLButtonElement).style.background = '#059669'}
                >
                  Browse Ready-Made
                </button>
              </div>

              {/* Status Cards */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '2rem',
                margin: '4rem 0'
              }}>
                <div style={{
                  background: 'white',
                  padding: '2rem',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                  border: '1px solid #e2e8f0'
                }}>
                  <h3 style={{ color: '#1e40af', marginBottom: '1rem' }}>54+ Verified Builders</h3>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                    Local craftspeople ready to bring your furniture vision to life
                  </p>
                </div>
                
                <div style={{
                  background: 'white',
                  padding: '2rem',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                  border: '1px solid #e2e8f0'
                }}>
                  <h3 style={{ color: '#059669', marginBottom: '1rem' }}>242+ Happy Customers</h3>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                    Satisfied customers with custom furniture pieces
                  </p>
                </div>
                
                <div style={{
                  background: 'white',
                  padding: '2rem',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                  border: '1px solid #e2e8f0'
                }}>
                  <h3 style={{ color: '#7c3aed', marginBottom: '1rem' }}>Real-Time Tracking</h3>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                    Track your custom furniture from design to delivery
                  </p>
                </div>
              </div>

              {/* Quick Access */}
              <div style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '12px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                border: '1px solid #e2e8f0',
                marginTop: '3rem'
              }}>
                <h3 style={{ color: '#374151', marginBottom: '1.5rem' }}>Quick Access</h3>
                <div style={{
                  display: 'flex',
                  gap: '1rem',
                  justifyContent: 'center',
                  flexWrap: 'wrap'
                }}>
                  <button 
                    onClick={() => window.location.href = '/admin'}
                    style={{
                      background: '#6b7280',
                      color: 'white',
                      padding: '0.75rem 1.5rem',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    Admin Dashboard
                  </button>
                  <button 
                    onClick={() => window.location.href = '/orders'}
                    style={{
                      background: '#6b7280',
                      color: 'white',
                      padding: '0.75rem 1.5rem',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    View Orders
                  </button>
                  <button 
                    onClick={() => window.location.href = '/builder-dashboard'}
                    style={{
                      background: '#6b7280',
                      color: 'white',
                      padding: '0.75rem 1.5rem',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    Builder Dashboard
                  </button>
                </div>
              </div>
            </div>
          </main>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}