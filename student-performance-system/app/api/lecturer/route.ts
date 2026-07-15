import { NextResponse } from 'next/server';
import { getDb, saveDb, StudentRecord } from '@/lib/db';
import { predictStudentPerformance } from '@/lib/ai';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lecturerId = searchParams.get('lecturerId');

    if (!lecturerId) {
      return NextResponse.json({ message: 'Lecturer ID is required' }, { status: 400 });
    }

    const db = getDb();
    
    // Find courses assigned to this lecturer
    const courses = db.courses.filter((c) => c.lecturerId === lecturerId);
    const courseIds = courses.map((c) => c.id);

    // Get records associated with these courses
    const records = db.records.filter((r) => courseIds.includes(r.courseId));

    // Get all approved students to allow the lecturer to register them in courses
    const students = db.users
      .filter((u) => u.role === 'STUDENT' && u.status === 'APPROVED')
      .map(({ password, ...u }) => u);

    return NextResponse.json({
      courses,
      records,
      students
    });
  } catch (error) {
    console.error('Lecturer API GET Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;
    const db = getDb();

    if (action === 'saveRecord') {
      const {
        id, // if editing
        studentId,
        courseId,
        attendance,
        assignment,
        cat,
        quiz,
        previousGpa,
        practical,
        participation,
        studyHours,
        exam
      } = body;

      if (!studentId || !courseId) {
        return NextResponse.json({ message: 'Student and Course are required' }, { status: 400 });
      }

      // Check if student exists and get name/regNo
      const student = db.users.find((u) => u.id === studentId);
      if (!student) {
        return NextResponse.json({ message: 'Student not found' }, { status: 404 });
      }

      // Run AI Prediction
      const prediction = predictStudentPerformance({
        attendance: Number(attendance),
        assignment: Number(assignment),
        cat: Number(cat),
        quiz: Number(quiz),
        previousGpa: Number(previousGpa),
        practical: Number(practical),
        participation,
        studyHours: Number(studyHours),
        exam: exam !== undefined && exam !== '' ? Number(exam) : undefined
      });

      let updatedRecord: StudentRecord;

      if (id) {
        // Edit mode
        const index = db.records.findIndex((r) => r.id === id);
        if (index === -1) {
          return NextResponse.json({ message: 'Record not found' }, { status: 404 });
        }
        
        updatedRecord = {
          ...db.records[index],
          attendance: Number(attendance),
          assignment: Number(assignment),
          cat: Number(cat),
          quiz: Number(quiz),
          previousGpa: Number(previousGpa),
          practical: Number(practical),
          participation,
          studyHours: Number(studyHours),
          exam: exam !== undefined && exam !== '' ? Number(exam) : undefined,
          ...prediction,
          updatedAt: new Date().toISOString()
        };

        db.records[index] = updatedRecord;
      } else {
        // Check duplicate record for same course & student
        const exists = db.records.some((r) => r.studentId === studentId && r.courseId === courseId);
        if (exists) {
          return NextResponse.json({ message: 'Student is already registered in this course' }, { status: 400 });
        }

        // Create mode
        updatedRecord = {
          id: `record-${Date.now()}`,
          studentId,
          studentName: student.name,
          studentRegNo: student.regNo || 'N/A',
          courseId,
          attendance: Number(attendance),
          assignment: Number(assignment),
          cat: Number(cat),
          quiz: Number(quiz),
          previousGpa: Number(previousGpa),
          practical: Number(practical),
          participation,
          studyHours: Number(studyHours),
          exam: exam !== undefined && exam !== '' ? Number(exam) : undefined,
          ...prediction,
          updatedAt: new Date().toISOString()
        };

        db.records.push(updatedRecord);
      }

      saveDb(db);
      return NextResponse.json({
        message: 'Student performance record saved and AI prediction updated successfully!',
        record: updatedRecord
      });
    }

    if (action === 'deleteRecord') {
      const { recordId } = body;
      db.records = db.records.filter((r) => r.id !== recordId);
      saveDb(db);
      return NextResponse.json({ message: 'Student record removed from course successfully!' });
    }

    return NextResponse.json({ message: 'Invalid lecturer action' }, { status: 400 });
  } catch (error) {
    console.error('Lecturer API POST Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
