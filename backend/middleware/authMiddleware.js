import { authService } from '../services/authService.js';

export const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const user = await authService.getUserByToken(token);
    
    req.user = {
      id: user.id,
      email: user.email,
      role: user.user_metadata?.role || 'Student',
      name: user.user_metadata?.name || ''
    };
    next();
  } catch (err) {
    console.error('Session verify failed:', err);
    res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
};

export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }
    
    const hasRole = Array.isArray(roles) 
      ? roles.includes(req.user.role) 
      : req.user.role === roles;

    if (!hasRole) {
      return res.status(403).json({ error: `Forbidden. Requires role: ${roles}` });
    }
    
    next();
  };
};
