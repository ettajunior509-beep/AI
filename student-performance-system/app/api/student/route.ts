import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');

    if (!studentId) {
      return NextResponse.json({ message: 'Student ID is required' }, { status: 400 });
    }

    const db = getDb();
    
    // Get all records for this student
    const records = db.records.filter((r) => r.studentId === studentId);

    // Map course details onto records for student view
    const courseMappedRecords = records.map((record) => {
      const course = db.courses.find((c) => c.id === record.courseId);
      return {
        ...record,
        courseName: course ? course.name : 'Unknown Course',
        courseCode: course ? course.code : 'N/A'
      };
    });

    // Also return basic student profile details
    const studentProfile = db.users.find((u) => u.id === studentId);
    if (!studentProfile) {
      return NextResponse.json({ message: 'Student profile not found' }, { status: 404 });
    }

    const { password, ...safeProfile } = studentProfile;

    return NextResponse.json({
      records: courseMappedRecords,
      profile: safeProfile
    });
  } catch (error) {
    console.error('Student API GET Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
