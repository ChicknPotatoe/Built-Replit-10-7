console.log("Starting main.tsx execution");

try {
  console.log("Importing React modules...");
  
  const { createRoot } = await import("react-dom/client");
  console.log("createRoot imported");
  
  const App = await import("./App");
  console.log("App component imported");
  
  await import("./index.css");
  console.log("CSS imported");
  
  const rootElement = document.getElementById("root");
  console.log("Root element:", rootElement);
  
  if (rootElement) {
    console.log("Creating React root...");
    const root = createRoot(rootElement);
    
    console.log("Rendering App...");
    root.render(<App.default />);
    
    console.log("React app successfully rendered!");
  } else {
    console.error("Root element not found!");
  }
} catch (error) {
  console.error("Error in main.tsx:", error);
  
  // Fallback for debugging
  const rootElement = document.getElementById("root");
  if (rootElement) {
    rootElement.innerHTML = `
      <div style="padding: 50px; text-align: center; font-family: Arial, sans-serif;">
        <h1 style="color: red;">React Loading Error</h1>
        <p>The original React application failed to load.</p>
        <pre style="background: #f5f5f5; padding: 20px; border-radius: 5px; text-align: left; margin: 20px 0;">${error.message}</pre>
        <p>Backend is operational. Check console for detailed error information.</p>
      </div>
    `;
  }
}
