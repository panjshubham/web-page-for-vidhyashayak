import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';

export interface CompletedTask {
  id: string;
  title: string;
  type: 'pathway' | 'solver' | 'document' | 'chat';
  content: string;
  dateCompleted: string;
}

export interface User {
  name: string;
  email: string;
  completedTasks: CompletedTask[];
}

interface AuthContextType {
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
  addTask: (task: CompletedTask) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// A mock database using localStorage
const db = {
  getUsers: (): Record<string, Omit<User, 'email'>> => {
    const users = localStorage.getItem('edu_users');
    return users ? JSON.parse(users) : {};
  },
  saveUsers: (users: Record<string, Omit<User, 'email'>>) => {
    localStorage.setItem('edu_users', JSON.stringify(users));
  },
  getCurrentUserEmail: (): string | null => {
    return localStorage.getItem('edu_currentUser');
  },
  setCurrentUserEmail: (email: string | null) => {
    if (email) {
      localStorage.setItem('edu_currentUser', email);
    } else {
      localStorage.removeItem('edu_currentUser');
    }
  },
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
        const userEmail = db.getCurrentUserEmail();
        if (userEmail) {
          const users = db.getUsers();
          const userData = users[userEmail];
          if (userData) {
            setCurrentUser({ email: userEmail, ...userData });
          }
        }
    } catch(e) {
        console.error("Failed to load user from local storage", e)
    } finally {
        setLoading(false);
    }
  }, []);

  const login = (user: User) => {
    setCurrentUser(user);
    db.setCurrentUserEmail(user.email);
  };

  const logout = () => {
    setCurrentUser(null);
    db.setCurrentUserEmail(null);
  };

  const addTask = (task: CompletedTask) => {
    if (!currentUser) return;

    const updatedUser: User = {
      ...currentUser,
      completedTasks: [task, ...currentUser.completedTasks],
    };
    
    setCurrentUser(updatedUser);

    const users = db.getUsers();
    const { email, ...userData } = updatedUser;
    users[email] = userData;
    db.saveUsers(users);
  };

  const value = { currentUser, login, logout, addTask };
  
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Expose the db for login/register components
export const authDb = db;