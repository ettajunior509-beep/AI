import fs from 'fs';
import path from 'path';

// Define DB Types
export interface User {
  id: string;
  email: string;
  password?: string; // stored as plain-text/simple hash for academic prototype simplicity
  name: string;
  role: 'ADMIN' | 'LECTURER' | 'STUDENT';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  department?: string;
  regNo?: string; // For students
  semester?: string; // For students
  createdAt: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
  lecturerId?: string; // lecturer assigned
}

export interface StudentRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentRegNo: string;
  courseId: string;
  attendance: number;       // 0 to 100
  assignment: number;       // 0 to 100
  cat: number;              // 0 to 100
  quiz: number;             // 0 to 100
  previousGpa: number;      // 0.0 to 4.0
  practical: number;        // 0 to 100
  participation: 'Low' | 'Medium' | 'High';
  studyHours: number;       // hours per day
  exam?: number;            // 0 to 100 (optional/pending)
  predictedStatus?: 'Pass' | 'At Risk' | 'Fail';
  predictionConfidence?: number; // percentage
  riskLevel?: 'Low' | 'Medium' | 'High';
  recommendations?: string[];
  updatedAt: string;
}

export interface DatabaseSchema {
  users: User[];
  courses: Course[];
  records: StudentRecord[];
  departments: string[];
}

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

// Helper to guarantee directory and seed defaults
function initializeDb() {
  const dirPath = path.dirname(DB_PATH);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  if (!fs.existsSync(DB_PATH)) {
    const defaultData: DatabaseSchema = {
      users: [
        {
          id: 'admin-1',
          email: 'admin@assistant.com',
          password: 'admin123',
          name: 'System Admin',
          role: 'ADMIN',
          status: 'APPROVED',
          createdAt: new Date().toISOString()
        },
        {
          id: 'lecturer-demo',
          email: 'lecturer@assistant.com',
          password: 'lecturer123',
          name: 'Dr. Jane Smith',
          role: 'LECTURER',
          status: 'APPROVED',
          department: 'Computer Science',
          createdAt: new Date().toISOString()
        },
        {
          id: 'student-demo1',
          email: 'student1@assistant.com',
          password: 'student123',
          name: 'John Doe',
          role: 'STUDENT',
          status: 'APPROVED',
          department: 'Computer Science',
          regNo: 'CS/2026/001',
          semester: 'Year 3 Semester 1',
          createdAt: new Date().toISOString()
        },
        {
          id: 'student-demo2',
          email: 'student2@assistant.com',
          password: 'student123',
          name: 'Alice Johnson',
          role: 'STUDENT',
          status: 'APPROVED',
          department: 'Computer Science',
          regNo: 'CS/2026/002',
          semester: 'Year 3 Semester 1',
          createdAt: new Date().toISOString()
        }
      ],
      departments: [
        'Computer Science',
        'Electrical Engineering',
        'Information Technology',
        'Mechanical Engineering'
      ],
      courses: [
        {
          id: 'course-ml',
          code: 'CS301',
          name: 'Machine Learning Techniques',
          department: 'Computer Science',
          lecturerId: 'lecturer-demo'
        },
        {
          id: 'course-wd',
          code: 'CS302',
          name: 'Web Application Development',
          department: 'Computer Science',
          lecturerId: 'lecturer-demo'
        },
        {
          id: 'course-db',
          code: 'CS303',
          name: 'Database Management Systems',
          department: 'Computer Science',
          lecturerId: 'lecturer-demo'
        }
      ],
      records: [
        {
          id: 'record-1',
          studentId: 'student-demo1',
          studentName: 'John Doe',
          studentRegNo: 'CS/2026/001',
          courseId: 'course-ml',
          attendance: 90,
          assignment: 80,
          cat: 75,
          quiz: 60,
          previousGpa: 3.4,
          practical: 70,
          participation: 'High',
          studyHours: 4,
          exam: 80,
          predictedStatus: 'Pass',
          predictionConfidence: 94,
          riskLevel: 'Low',
          recommendations: [
            'Keep attending lectures.',
            'Continue submitting assignments on time.',
            'Maintain your study schedule.'
          ],
          updatedAt: new Date().toISOString()
        },
        {
          id: 'record-2',
          studentId: 'student-demo2',
          studentName: 'Alice Johnson',
          studentRegNo: 'CS/2026/002',
          courseId: 'course-ml',
          attendance: 45,
          assignment: 20,
          cat: 30,
          quiz: 25,
          previousGpa: 1.8,
          practical: 40,
          participation: 'Low',
          studyHours: 1,
          predictedStatus: 'Fail',
          predictionConfidence: 91,
          riskLevel: 'High',
          recommendations: [
            'Attend tutorial classes.',
            'Meet your lecturer immediately to discuss performance.',
            'Improve attendance rate (minimum target 75%).',
            'Complete and submit outstanding assignments.',
            'Increase daily study hours to at least 3 hours.'
          ],
          updatedAt: new Date().toISOString()
        }
      ]
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2), 'utf-8');
  }
}

export function getDb(): DatabaseSchema {
  initializeDb();
  try {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data) as DatabaseSchema;
  } catch (error) {
    console.error('Error reading DB:', error);
    return { users: [], courses: [], records: [], departments: [] };
  }
}

export function saveDb(data: DatabaseSchema): boolean {
  initializeDb();
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing DB:', error);
    return false;
  }
}
