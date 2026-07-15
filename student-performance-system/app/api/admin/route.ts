import { NextResponse } from 'next/server';
import { getDb, saveDb, Course, User } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const db = getDb();
    
    // Aggregate system stats
    const totalUsers = db.users.length;
    const pendingApprovals = db.users.filter((u) => u.status === 'PENDING');
    const approvedLecturers = db.users.filter((u) => u.role === 'LECTURER' && u.status === 'APPROVED');
    const approvedStudents = db.users.filter((u) => u.role === 'STUDENT' && u.status === 'APPROVED');
    const coursesCount = db.courses.length;
    const recordsCount = db.records.length;
    
    // Performance outcomes stats
    const passCount = db.records.filter((r) => r.predictedStatus === 'Pass').length;
    const failCount = db.records.filter((r) => r.predictedStatus === 'Fail').length;
    const riskCount = db.records.filter((r) => r.predictedStatus === 'At Risk').length;

    return NextResponse.json({
      stats: {
        totalUsers,
        pendingCount: pendingApprovals.length,
        lecturersCount: approvedLecturers.length,
        studentsCount: approvedStudents.length,
        coursesCount,
        recordsCount,
        passCount,
        failCount,
        riskCount
      },
      pendingApprovals,
      departments: db.departments,
      courses: db.courses,
      users: db.users.map(({ password, ...u }) => u) // safe mapping
    });
  } catch (error) {
    console.error('Admin API GET Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;
    const db = getDb();

    if (action === 'approveUser') {
      const { userId } = body;
      const user = db.users.find((u) => u.id === userId);
      if (!user) {
        return NextResponse.json({ message: 'User not found' }, { status: 404 });
      }
      user.status = 'APPROVED';
      saveDb(db);
      return NextResponse.json({ message: `User ${user.name} approved successfully!` });
    }

    if (action === 'rejectUser') {
      const { userId } = body;
      const user = db.users.find((u) => u.id === userId);
      if (!user) {
        return NextResponse.json({ message: 'User not found' }, { status: 404 });
      }
      user.status = 'REJECTED';
      saveDb(db);
      return NextResponse.json({ message: `User ${user.name} registration rejected.` });
    }

    if (action === 'createCourse') {
      const { code, name, department, lecturerId } = body;
      if (!code || !name || !department) {
        return NextResponse.json({ message: 'Missing course details' }, { status: 400 });
      }
      
      const newCourse: Course = {
        id: `course-${Date.now()}`,
        code,
        name,
        department,
        lecturerId
      };
      
      db.courses.push(newCourse);
      saveDb(db);
      return NextResponse.json({ message: 'Course created successfully!', course: newCourse });
    }

    if (action === 'createDepartment') {
      const { name } = body;
      if (!name) {
        return NextResponse.json({ message: 'Department name is required' }, { status: 400 });
      }
      if (db.departments.includes(name)) {
        return NextResponse.json({ message: 'Department already exists' }, { status: 400 });
      }
      
      db.departments.push(name);
      saveDb(db);
      return NextResponse.json({ message: 'Department created successfully!', department: name });
    }

    if (action === 'deleteCourse') {
      const { courseId } = body;
      db.courses = db.courses.filter((c) => c.id !== courseId);
      // Remove any student records associated with this course
      db.records = db.records.filter((r) => r.courseId !== courseId);
      saveDb(db);
      return NextResponse.json({ message: 'Course deleted successfully!' });
    }

    if (action === 'deleteUser') {
      const { userId } = body;
      db.users = db.users.filter((u) => u.id !== userId);
      // Clean up records for students/lecturers deleted
      db.records = db.records.filter((r) => r.studentId !== userId);
      saveDb(db);
      return NextResponse.json({ message: 'User deleted successfully!' });
    }

    return NextResponse.json({ message: 'Invalid admin action' }, { status: 400 });
  } catch (error) {
    console.error('Admin API POST Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
