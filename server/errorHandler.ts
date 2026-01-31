export class ErrorHandler {
  static handle(res: any, error: any, context: string = "Operation failed") {
    console.error(`${context}:`, error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation failed', details: error.message });
    }
    
    if (error.name === 'NotFoundError' || error.message.includes('not found')) {
      return res.status(404).json({ error: 'Resource not found' });
    }

    if (error.status === 401 || error.message.includes('Unauthorized')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Default to 500 but hide internal details in production
    const isDev = process.env.NODE_ENV === 'development';
    res.status(500).json({ 
      error: 'Internal server error',
      context,
      details: isDev ? (error instanceof Error ? error.message : String(error)) : undefined
    });
  }
}
