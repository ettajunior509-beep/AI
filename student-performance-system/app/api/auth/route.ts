import { NextResponse } from 'next/server';
import { getDb, saveDb, User } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    const db = getDb();

    if (action === 'login') {
      const { email, password, role } = body;

      const user = db.users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.role === role
      );

      if (!user) {
        return NextResponse.json(
          { message: 'Invalid email or password' },
          { status: 401 }
        );
      }

      // Check password (simple comparison for prototype)
      if (user.password !== password) {
        return NextResponse.json(
          { message: 'Invalid email or password' },
          { status: 401 }
        );
      }

      // Check approval status
      if (user.status === 'PENDING') {
        return NextResponse.json(
          { message: 'Your account is pending administrator approval. Please wait for an administrator to review your request.' },
          { status: 403 }
        );
      }

      if (user.status === 'REJECTED') {
        return NextResponse.json(
          { message: 'Your account registration was rejected by the administrator.' },
          { status: 403 }
        );
      }

      // Successful login - return user (omit password)
      const { password: _, ...safeUser } = user;
      return NextResponse.json({ user: safeUser });
    }

    if (action === 'register') {
      const { email, password, name, role, department, regNo, semester } = body;

      // Validate basic details
      if (!email || !password || !name || !role) {
        return NextResponse.json(
          { message: 'All fields are required' },
          { status: 400 }
        );
      }

      // Check if user already exists
      const existingUser = db.users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.role === role
      );

      if (existingUser) {
        return NextResponse.json(
          { message: 'An account with this email and role already exists' },
          { status: 400 }
        );
      }

      // Create new user (pending approval)
      const newUser: User = {
        id: `${role.toLowerCase()}-${Date.now()}`,
        email: email.toLowerCase(),
        password, // stored plain-text for academic demonstration
        name,
        role,
        status: 'PENDING', // registration always requires admin approval
        department,
        regNo: role === 'STUDENT' ? regNo : undefined,
        semester: role === 'STUDENT' ? semester : undefined,
        createdAt: new Date().toISOString()
      };

      db.users.push(newUser);
      saveDb(db);

      return NextResponse.json({
        message: 'Registration successful! Your account is pending administrator approval.',
        user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, status: newUser.status }
      });
    }

    return NextResponse.json({ message: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Auth API Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
