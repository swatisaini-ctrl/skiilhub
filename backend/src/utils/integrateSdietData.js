import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const LOCKED_PASSWORD_HASH = '$2a$10$LOCKED_DIRECTORY_PROFILE_SDIET_NO_LOGIN_ACCOUNT_2026';

async function integrate() {
  console.log('🚀 Starting SKILLHUB Official SDIET Data Integration...\n');
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const report = {
    departments: { inserted: 0, updated: 0, skipped: 0 },
    semesters: { inserted: 0, skipped: 0 },
    faculty: { inserted: 0, skipped: 0 },
    subjects: { inserted: 0, skipped: 0 },
    announcements: { inserted: 0, skipped: 0 }
  };

  // 1. DEPARTMENTS
  const officialDepts = [
    { name: 'Department of Computer Science & Engineering', code: 'CSE', description: 'B.Tech Computer Science & Engineering with specializations in AI, Data Science, and Software Development.' },
    { name: 'Department of Computer Applications', code: 'DCA', description: 'Bachelor of Computer Applications (BCA) & MCA programs focusing on software engineering, cloud, and web technologies.' },
    { name: 'Department of Mechanical Engineering', code: 'ME', description: 'B.Tech Mechanical Engineering with advanced labs in robotics, thermodynamics, and manufacturing.' },
    { name: 'Department of Applied Science & Humanities', code: 'ASH', description: 'Foundational sciences, Engineering Mathematics, Physics, Chemistry, and Environmental Studies.' },
    { name: 'Department of Management Studies', code: 'DMS', description: 'BBA & MBA business administration programs specializing in finance, digital marketing, and operations.' }
  ];

  const deptMap = {}; // code -> _id

  for (const d of officialDepts) {
    const existing = await db.collection('departments').findOne({ code: d.code });
    if (existing) {
      await db.collection('departments').updateOne(
        { _id: existing._id },
        { $set: { name: d.name, description: d.description, isActive: true } }
      );
      deptMap[d.code] = existing._id;
      report.departments.updated++;
      console.log(`  ✓ Updated Department: ${d.name} (${d.code})`);
    } else {
      const res = await db.collection('departments').insertOne({
        name: d.name,
        code: d.code,
        description: d.description,
        headOfDepartment: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      deptMap[d.code] = res.insertedId;
      report.departments.inserted++;
      console.log(`  + Inserted Department: ${d.name} (${d.code})`);
    }
  }

  // 2. SEMESTERS
  // Map standard semesters for each department
  const semConfigs = [
    { deptCode: 'CSE', maxSem: 8 },
    { deptCode: 'DCA', maxSem: 6 },
    { deptCode: 'ME', maxSem: 8 },
    { deptCode: 'ASH', maxSem: 2 },
    { deptCode: 'DMS', maxSem: 6 }
  ];

  const semMap = {}; // `${deptCode}_Sem${num}` -> _id

  for (const cfg of semConfigs) {
    const deptId = deptMap[cfg.deptCode];
    for (let semNum = 1; semNum <= cfg.maxSem; semNum++) {
      const existing = await db.collection('semesters').findOne({
        department: deptId,
        number: semNum
      });
      if (existing) {
        semMap[`${cfg.deptCode}_Sem${semNum}`] = existing._id;
        report.semesters.skipped++;
      } else {
        const res = await db.collection('semesters').insertOne({
          number: semNum,
          name: `Semester ${semNum}`,
          department: deptId,
          academicYear: '2025-2026',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        semMap[`${cfg.deptCode}_Sem${semNum}`] = res.insertedId;
        report.semesters.inserted++;
      }
    }
  }
  console.log(`\n  ✓ Semesters Processed (Inserted: ${report.semesters.inserted}, Existing: ${report.semesters.skipped})`);

  // 3. FACULTY PROFILES (47 Official SDIET Members)
  const facultyProfiles = [
    // CSE
    { name: 'Ms. Amita Gautam', designation: 'Academic Coordinator DCSE, Assistant Professor', email: 'amita.gautam@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Mr. Shrish Gupta', designation: 'Assistant Professor', email: 'shrish.gupta@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Vaishali', designation: 'Assistant Professor', email: 'vaishali@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Vineeta Chaudhary', designation: 'Assistant Professor', email: 'vineeta.choudhary@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Rachna Srivastava', designation: 'Assistant Professor', email: 'rachna.srivastava@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Shivani Bansal', designation: 'Assistant Professor', email: 'shivani@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Dr. Deepika Khurana', designation: 'Assistant Professor', email: 'deepika.khurana@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Ranu Verma', designation: 'Assistant Professor', email: 'ranu@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Nikita Narang', designation: 'Assistant Professor', email: 'nikita@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Sangeeta', designation: 'Assistant Professor', email: 'sangeeta@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Vaishali Oberoi', designation: 'Assistant Professor', email: 'vaishali.oberoi@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Anushree Chausalkar', designation: 'Assistant Professor', email: 'anushree.chausalkar@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Parveen Kumar', designation: 'Assistant Professor', email: 'parveenkumar@satyug.edu.in', deptCode: 'CSE' },
    { name: 'Ms. Ruchi', designation: 'Assistant Professor', email: 'ruchi.cse@satyug.edu.in', deptCode: 'CSE' },

    // DCA (BCA / MCA)
    { name: 'Ms. Mrinal Manjari', designation: 'Academic Coordinator BCA, Assistant Professor', email: 'mrinal.manjari@satyug.edu.in', deptCode: 'DCA' },
    { name: 'Mr. Shiv Kumar', designation: 'Assistant Professor', email: 'shiv.kumar@satyug.edu.in', deptCode: 'DCA' },
    { name: 'Ms. Seema', designation: 'Assistant Professor', email: 'seema@satyug.edu.in', deptCode: 'DCA' },
    { name: 'Ms. Shipra Goel', designation: 'Assistant Professor', email: 'shipra.goel@satyug.edu.in', deptCode: 'DCA' },
    { name: 'Ms. Ritu Attri', designation: 'Assistant Professor', email: 'ritu.attri@satyug.edu.in', deptCode: 'DCA' },
    { name: 'Ms. Ayushi Rajput', designation: 'Assistant Professor', email: 'ayushi.rajput@satyug.edu.in', deptCode: 'DCA' },
    { name: 'Ms. Maridula Moudgil', designation: 'Assistant Professor', email: 'maridula.moudgil@satyug.edu.in', deptCode: 'DCA' },
    { name: 'Ms. Heteshi Gupta', designation: 'Assistant Professor', email: 'heteshi.gupta@satyug.edu.in', deptCode: 'DCA' },
    { name: 'Ms. Diksha Singh', designation: 'Assistant Professor', email: 'diksha.singh@satyug.edu.in', deptCode: 'DCA' },

    // ME
    { name: 'Dr. Shailendra Kumar', designation: 'Principal & Professor', email: 'principal@satyug.edu.in', deptCode: 'ME' },
    { name: 'Mr. Vivekanand Jha', designation: 'Assistant Professor', email: 'vivekanand.jha@satyug.edu.in', deptCode: 'ME' },
    { name: 'Mr. Sumit Rathee', designation: 'Assistant Professor & TPO', email: 'tpo@satyug.edu.in', deptCode: 'ME' },

    // ASH
    { name: 'Dr. Ashok Kumar', designation: 'Professor (Mathematics) & HOD', email: 'dr.ashokkumar@satyug.edu.in', deptCode: 'ASH' },
    { name: 'Dr. S.S. Mudgal', designation: 'Professor (Mathematics)', email: 'ss.mudgal@satyug.edu.in', deptCode: 'ASH' },
    { name: 'Dr. Mayank Verma', designation: 'Professor (Chemistry)', email: 'dr.mayankverma@satyug.edu.in', deptCode: 'ASH' },
    { name: 'Ms. Sonia Walia', designation: 'Assistant Professor (English)', email: 'sonia.walia@satyug.edu.in', deptCode: 'ASH' },
    { name: 'Mr. Rakesh Kumar', designation: 'Assistant Professor (Physics)', email: 'rakesh.kumar@satyug.edu.in', deptCode: 'ASH' },
    { name: 'Ms. Bhavya Batra', designation: 'Assistant Professor (Mathematics)', email: 'bhavya.batra@satyug.edu.in', deptCode: 'ASH' },
    { name: 'Ms. Sheetal Kaushik', designation: 'Assistant Professor (English)', email: 'sheetal.kaushik@satyug.edu.in', deptCode: 'ASH' },
    { name: 'Dr. Mansi Rastogi', designation: 'Assistant Professor (EVS & Biology)', email: 'mansi.rastogi@satyug.edu.in', deptCode: 'ASH' },
    { name: 'Dr. Priyavada', designation: 'Assistant Professor (Mathematics)', email: 'priyavada@satyug.edu.in', deptCode: 'ASH' },
    { name: 'Ms. Khushali Tyagi', designation: 'Assistant Professor (Mathematics)', email: 'khushali.tyagi@satyug.edu.in', deptCode: 'ASH' },

    // DMS
    { name: 'Prof. Dr. Manpreet Kaur', designation: 'Professor & HOD', email: 'dr.manpreet@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Dr. Munish', designation: 'Professor & Deputy HOD', email: 'dr.munish@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Dr. Ravi Kumar Bakshi', designation: 'Associate Professor', email: 'ravi.bakshi@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Dr. Richa Khugshal', designation: 'Associate Professor', email: 'richa.khugshal@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Dr. Sneha Sharma', designation: 'Assistant Professor', email: 'sneha.sharma@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Dr. Sanjana Kaushik', designation: 'Assistant Professor', email: 'sanjanakaushik@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Ms. Chitrakshi Hooda', designation: 'Assistant Professor', email: 'chitrakshi@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Mr. Paramjeet Singh', designation: 'Assistant Professor', email: 'paramjeet.singh@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Ms. Neha Bajaj', designation: 'Assistant Professor', email: 'neha.bajaj@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Ms. Renu Mittal', designation: 'Assistant Professor', email: 'renu.mittal@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Mr. Raghav Kumar Jha', designation: 'Assistant Professor', email: 'raghav.kumar@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Ms. Shubham Aggarwal', designation: 'Assistant Professor', email: 'shubham.agarwal@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Ms. Vandana Sharma', designation: 'Assistant Professor', email: 'vandana.sharma@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Mr. Jitender Singh', designation: 'Assistant Professor', email: 'jitender.singh@satyug.edu.in', deptCode: 'DMS' },
    { name: 'Ms. Shalaka Om Prakash Tanwar', designation: 'Assistant Professor', email: 'shalaka.tanwar@satyug.edu.in', deptCode: 'DMS' }
  ];

  const facultyMap = {}; // name -> _id

  for (const fac of facultyProfiles) {
    const existing = await db.collection('users').findOne({ email: fac.email.toLowerCase() });
    if (existing) {
      await db.collection('users').updateOne(
        { _id: existing._id },
        {
          $set: {
            name: fac.name,
            designation: fac.designation,
            department: deptMap[fac.deptCode],
            role: 'faculty',
            isActive: true
          }
        }
      );
      facultyMap[fac.name] = existing._id;
      report.faculty.skipped++;
    } else {
      const res = await db.collection('users').insertOne({
        name: fac.name,
        email: fac.email.toLowerCase(),
        password: LOCKED_PASSWORD_HASH,
        role: 'faculty',
        department: deptMap[fac.deptCode],
        designation: fac.designation,
        semester: null,
        phone: '',
        avatar: '',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      facultyMap[fac.name] = res.insertedId;
      report.faculty.inserted++;
    }
  }

  // Update HODs in departments
  await db.collection('departments').updateOne({ code: 'CSE' }, { $set: { headOfDepartment: facultyMap['Ms. Amita Gautam'] } });
  await db.collection('departments').updateOne({ code: 'DCA' }, { $set: { headOfDepartment: facultyMap['Ms. Mrinal Manjari'] } });
  await db.collection('departments').updateOne({ code: 'ME' }, { $set: { headOfDepartment: facultyMap['Dr. Shailendra Kumar'] } });
  await db.collection('departments').updateOne({ code: 'ASH' }, { $set: { headOfDepartment: facultyMap['Dr. Ashok Kumar'] } });
  await db.collection('departments').updateOne({ code: 'DMS' }, { $set: { headOfDepartment: facultyMap['Prof. Dr. Manpreet Kaur'] } });

  console.log(`  ✓ Faculty Profiles Processed (Inserted: ${report.faculty.inserted}, Updated: ${report.faculty.skipped})`);

  // 4. VERIFIED SUBJECTS CATALOG & FACULTY ALLOCATIONS
  const officialSubjects = [
    // CSE Semester 1
    {
      code: 'BSC-01',
      name: 'Biology for Engineers',
      deptCode: 'CSE',
      semKey: 'CSE_Sem1',
      facultyName: 'Dr. Mansi Rastogi',
      credits: 3,
      syllabus: 'Biomolecules, cellular architecture, enzyme kinetics, bioinformatics foundations.'
    },
    {
      code: 'BSC-02',
      name: 'Engineering Mathematics I',
      deptCode: 'CSE',
      semKey: 'CSE_Sem1',
      facultyName: 'Dr. Ashok Kumar',
      credits: 4,
      syllabus: 'Calculus, matrices, linear algebra, vector spaces and differential equations.'
    },
    {
      code: 'BSC-03',
      name: 'Engineering Physics',
      deptCode: 'CSE',
      semKey: 'CSE_Sem1',
      facultyName: 'Mr. Rakesh Kumar',
      credits: 4,
      syllabus: 'Wave optics, lasers, fiber optics, quantum mechanics, and electrodynamics.'
    },
    {
      code: 'ESC-01',
      name: 'Programming for Problem Solving in C',
      deptCode: 'CSE',
      semKey: 'CSE_Sem1',
      facultyName: 'Ms. Amita Gautam',
      credits: 4,
      syllabus: 'Algorithms, flowcharting, C fundamentals, arrays, pointers, file structures.'
    },

    // CSE Semester 3
    {
      code: 'HSMC-03',
      name: 'Organisational Behaviour',
      deptCode: 'CSE',
      semKey: 'CSE_Sem3',
      facultyName: 'Ms. Sonia Walia',
      credits: 3,
      syllabus: 'Personality, motivation, group dynamics, organizational culture and leadership.'
    },
    {
      code: 'PCC-CS-301',
      name: 'Data Structures & Algorithms',
      deptCode: 'CSE',
      semKey: 'CSE_Sem3',
      facultyName: 'Mr. Shrish Gupta',
      credits: 4,
      syllabus: 'Arrays, stacks, queues, linked lists, trees, graphs, sorting and asymptotic analysis.'
    },
    {
      code: 'PCC-CS-303',
      name: 'Digital Electronics',
      deptCode: 'CSE',
      semKey: 'CSE_Sem3',
      facultyName: 'Ms. Vineeta Chaudhary',
      credits: 3,
      syllabus: 'Logic gates, Boolean algebra, combinational circuits, flip-flops, sequential circuits.'
    },

    // CSE Semester 5
    {
      code: 'PCC-CS-501',
      name: 'Database Management Systems',
      deptCode: 'CSE',
      semKey: 'CSE_Sem5',
      facultyName: 'Ms. Rachna Srivastava',
      credits: 4,
      syllabus: 'Relational model, SQL, normalization (1NF-BCNF), transaction management, ACID properties.'
    },
    {
      code: 'PCC-CS-503',
      name: 'Object Oriented Programming',
      deptCode: 'CSE',
      semKey: 'CSE_Sem5',
      facultyName: 'Ms. Shivani Bansal',
      credits: 4,
      syllabus: 'Classes, objects, inheritance, polymorphism, templates, exception handling in Java/C++.'
    },
    {
      code: 'ESC-501',
      name: 'Signals and Systems',
      deptCode: 'CSE',
      semKey: 'CSE_Sem5',
      facultyName: 'Ms. Vaishali',
      credits: 3,
      syllabus: 'Continuous and discrete signals, LTI systems, Fourier analysis, Laplace and Z-transforms.'
    },
    {
      code: 'MC-01',
      name: 'Constitution of India',
      deptCode: 'CSE',
      semKey: 'CSE_Sem5',
      facultyName: 'Ms. Sheetal Kaushik',
      credits: 2,
      syllabus: 'Constitutional history, fundamental rights, directive principles, governance framework.'
    },

    // CSE Semester 7
    {
      code: 'PEC-CS-D-701',
      name: 'Speech and Natural Language Processing',
      deptCode: 'CSE',
      semKey: 'CSE_Sem7',
      facultyName: 'Ms. Amita Gautam',
      credits: 3,
      syllabus: 'Morphological analysis, N-gram models, POS tagging, parsing, transformers and LLMs.'
    },
    {
      code: 'PEC-CS-D-702-I',
      name: 'Data Analytics',
      deptCode: 'CSE',
      semKey: 'CSE_Sem7',
      facultyName: 'Ms. Nikita Narang',
      credits: 3,
      syllabus: 'Exploratory data analysis, statistical inference, regression, visualization techniques.'
    },
    {
      code: 'PEC-CS-D-703',
      name: 'Neural Networks and Deep Learning',
      deptCode: 'CSE',
      semKey: 'CSE_Sem7',
      facultyName: 'Ms. Ranu Verma',
      credits: 3,
      syllabus: 'Perceptrons, backpropagation, CNNs, RNNs, backprop through time, loss optimization.'
    },
    {
      code: 'OEC-CS-701-II',
      name: 'R Programming',
      deptCode: 'CSE',
      semKey: 'CSE_Sem7',
      facultyName: 'Ms. Anushree Chausalkar',
      credits: 3,
      syllabus: 'Data frames, ggplot2, statistical computing, hypothesis testing, predictive models in R.'
    },
    {
      code: 'OEC-CS-702-II',
      name: 'Basics of Cloud Computing',
      deptCode: 'CSE',
      semKey: 'CSE_Sem7',
      facultyName: 'Ms. Sangeeta',
      credits: 3,
      syllabus: 'IaaS, PaaS, SaaS, virtualization, AWS/Azure fundamentals, cloud security architectures.'
    },

    // DCA (BCA)
    {
      code: 'BCA-DS-4',
      name: 'Data Structures using C',
      deptCode: 'DCA',
      semKey: 'DCA_Sem4',
      facultyName: 'Ms. Mrinal Manjari',
      credits: 4,
      syllabus: 'Linear and non-linear data structures, binary trees, algorithm complexities.'
    },
    {
      code: 'BCA-DBMS-4',
      name: 'Database Management Systems',
      deptCode: 'DCA',
      semKey: 'DCA_Sem4',
      facultyName: 'Mr. Shiv Kumar',
      credits: 4,
      syllabus: 'Relational algebra, ER diagrams, SQL queries, indexing, integrity constraints.'
    },
    {
      code: 'BCA-OOP-4',
      name: 'Object Oriented Programming using Java',
      deptCode: 'DCA',
      semKey: 'DCA_Sem4',
      facultyName: 'Ms. Seema',
      credits: 4,
      syllabus: 'Java JVM architecture, multithreading, packages, collections framework, JDBC.'
    },
    {
      code: 'BCA-OS-4',
      name: 'Operating System Fundamentals',
      deptCode: 'DCA',
      semKey: 'DCA_Sem4',
      facultyName: 'Ms. Ayushi Rajput',
      credits: 3,
      syllabus: 'Process scheduling, deadlocks, memory virtualization, paging, file systems.'
    },

    // DMS (BBA)
    {
      code: 'BBA-GN-601',
      name: 'Project Management',
      deptCode: 'DMS',
      semKey: 'DMS_Sem6',
      facultyName: 'Prof. Dr. Manpreet Kaur',
      credits: 3,
      syllabus: 'Project life cycle, WBS, CPM/PERT networks, risk mitigation, feasibility analysis.'
    },
    {
      code: 'BBA-GN-602',
      name: 'E-Commerce & Digital Business',
      deptCode: 'DMS',
      semKey: 'DMS_Sem6',
      facultyName: 'Dr. Munish',
      credits: 3,
      syllabus: 'B2B/B2C models, digital payment gateways, cybersecurity, e-business strategies.'
    },
    {
      code: 'BBG-108-V',
      name: 'Macro Economics',
      deptCode: 'DMS',
      semKey: 'DMS_Sem2',
      facultyName: 'Dr. Ravi Kumar Bakshi',
      credits: 3,
      syllabus: 'National income accounting, monetary and fiscal policies, inflation, Keynesian models.'
    },
    {
      code: 'BBG-205-V',
      name: 'Financial Management',
      deptCode: 'DMS',
      semKey: 'DMS_Sem4',
      facultyName: 'Dr. Sneha Sharma',
      credits: 4,
      syllabus: 'Capital budgeting, cost of capital, capital structure, working capital management.'
    },

    // ME
    {
      code: 'PCC-ME-301',
      name: 'Thermodynamics',
      deptCode: 'ME',
      semKey: 'ME_Sem3',
      facultyName: 'Mr. Vivekanand Jha',
      credits: 4,
      syllabus: 'Zeroth, first and second laws of thermodynamics, entropy, power cycles.'
    },
    {
      code: 'PCC-ME-501',
      name: 'Manufacturing Technology',
      deptCode: 'ME',
      semKey: 'ME_Sem5',
      facultyName: 'Mr. Sumit Rathee',
      credits: 4,
      syllabus: 'Machining, casting, metal forming, welding, and advanced non-traditional methods.'
    },
    {
      code: 'PCC-ME-701',
      name: 'Computer Aided Design (CAD/CAM)',
      deptCode: 'ME',
      semKey: 'ME_Sem7',
      facultyName: 'Dr. Shailendra Kumar',
      credits: 4,
      syllabus: 'Geometric modeling, 3D transformations, finite element concepts, CNC programming.'
    }
  ];

  for (const s of officialSubjects) {
    const deptId = deptMap[s.deptCode];
    const semId = semMap[s.semKey] || semMap[`${s.deptCode}_Sem1`];
    const facId = facultyMap[s.facultyName] || null;

    const existing = await db.collection('subjects').findOne({
      code: s.code,
      department: deptId
    });

    if (existing) {
      await db.collection('subjects').updateOne(
        { _id: existing._id },
        {
          $set: {
            name: s.name,
            semester: semId,
            faculty: facId || existing.faculty,
            credits: s.credits,
            syllabus: s.syllabus,
            isActive: true
          }
        }
      );
      report.subjects.skipped++;
    } else {
      await db.collection('subjects').insertOne({
        name: s.name,
        code: s.code,
        department: deptId,
        semester: semId,
        faculty: facId,
        credits: s.credits,
        description: `Official course curriculum for ${s.name} at Satyug Darshan Institute of Engineering & Technology.`,
        syllabus: s.syllabus,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      report.subjects.inserted++;
    }
  }

  console.log(`  ✓ Subjects Catalog Processed (Inserted: ${report.subjects.inserted}, Updated/Existing: ${report.subjects.skipped})`);

  // 5. OFFICIAL NOTICES & ANNOUNCEMENTS
  const adminUser = await db.collection('users').findOne({ role: 'admin' });
  const adminId = adminUser ? adminUser._id : Object.values(facultyMap)[0];

  const officialNotices = [
    {
      title: 'LAST DATE FOR FILLING OF 6TH SEMESTER THEORY SUPPLEMENTARY FOR PASS-OUT STUDENTS (BBA/BCA)',
      content: 'Official circular regarding examination form submission deadline for 6th Semester theory supplementary exams for passed-out batches of BBA and BCA.',
      priority: 'urgent',
      targetAudience: 'all',
      publishedDate: 'November 2, 2026',
      attachmentUrl: 'https://www.satyug.edu.in/wp-content/uploads/2026/10/important_notice_semester_supplementary_deadline.webp'
    },
    {
      title: 'Special Mercy Chance for Pass-Out Students (September 2026 Examination)',
      content: 'SDIET examination branch circular announcing the special mercy chance granted by the university for pass-out students across all UG/PG streams.',
      priority: 'high',
      targetAudience: 'all',
      publishedDate: 'September 2026',
      attachmentUrl: 'https://www.satyug.edu.in/wp-content/uploads/2026/09/Special-mercy-chance-for-pass-out-students-Sept.-2026.pdf'
    },
    {
      title: 'Final Date-Sheet for Special Supplementary Examination, September 2026',
      content: 'Official timetable and examination center instructions for all branches appearing in the special supplementary evaluation.',
      priority: 'high',
      targetAudience: 'students',
      publishedDate: 'September 2026',
      attachmentUrl: 'https://satyug.edu.in/wp-content/themes/Satyugdarshan-collage/assets/Images/Final%20Date-sheet%20for%20Special%20Supplementary%20Examination,%20September-2026.pdf'
    },
    {
      title: 'Schedule for Filling Examination Forms for Special Supplementary Reappear Examinations',
      content: 'Notice for passing out 2026 and passed out 2024-2025 students regarding portal submission window and fee schedule.',
      priority: 'medium',
      targetAudience: 'students',
      publishedDate: 'August 2026',
      attachmentUrl: 'https://www.satyug.edu.in/wp-content/uploads/2026/08/Notification-Regarding-Schedule-for-Filling-Examination-Forms-for-Special-Supplementary-Reappear-Examinations-–-UG-and-PG-Programmes-Passing-Out-2026-Passed-Out-2024–2025-3.pdf'
    },
    {
      title: 'Kalpana Chawla Chhatravratti Yojna for Girls (B.Tech 2025 Admission Batch)',
      content: 'State government merit scholarship circular for eligible female engineering students enrolled in B.Tech programs at SDIET.',
      priority: 'medium',
      targetAudience: 'students',
      department: deptMap['CSE'],
      publishedDate: 'July 2026',
      attachmentUrl: 'https://www.satyug.edu.in/wp-content/uploads/2026/07/Kalpana-Chawla-Chhatravratti-Yojna-for-Girls-B.-Tech.-2025-Admission-Batch.pdf'
    },
    {
      title: 'Notice regarding Registration for Odd Semester AY 2026–27',
      content: 'Notification to all continuing students regarding semester course registration, elective selection, and academic calendar commencement.',
      priority: 'high',
      targetAudience: 'all',
      publishedDate: 'June 2026',
      attachmentUrl: 'https://www.satyug.edu.in/wp-content/uploads/2026/06/Notice-regarding-Registration-for-Odd-Semester-AY-2026-27.pdf'
    }
  ];

  for (const n of officialNotices) {
    const existing = await db.collection('announcements').findOne({ title: n.title });
    if (existing) {
      await db.collection('announcements').updateOne(
        { _id: existing._id },
        {
          $set: {
            content: n.content,
            priority: n.priority,
            publishedDate: n.publishedDate,
            attachmentUrl: n.attachmentUrl,
            isActive: true
          }
        }
      );
      report.announcements.skipped++;
    } else {
      await db.collection('announcements').insertOne({
        title: n.title,
        content: n.content,
        priority: n.priority,
        targetAudience: n.targetAudience,
        department: n.department || null,
        subject: null,
        publishedDate: n.publishedDate,
        attachmentUrl: n.attachmentUrl,
        createdBy: adminId,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      report.announcements.inserted++;
    }
  }

  console.log(`  ✓ Official Notices Processed (Inserted: ${report.announcements.inserted}, Updated: ${report.announcements.skipped})`);

  console.log('\n🎉 Official SDIET College Data Integration Complete!');
  console.log('Final Summary Report:', JSON.stringify(report, null, 2));

  process.exit(0);
}

integrate().catch((err) => {
  console.error('Integration Error:', err);
  process.exit(1);
});
