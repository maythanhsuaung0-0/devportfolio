// Owner-supplied copy and display details for the About notebook.
export const storyPages = [
  {
    id: 'how-it-started',
    title: 'How it started',
    body: 'I’ve been building websites and apps since 2020, and I still get excited when an idea turns into something I can use. I enjoy making everyday tasks easier and having the freedom to build something just because I wish it existed.',
  },
  {
    id: 'how-i-learn',
    title: 'How I learn',
    body: 'I learn best by experimenting, getting stuck, and figuring out what went wrong. When something catches my interest, I tend to follow it beyond what’s required. That’s how I ended up joining a machine learning class without taking it for credit, simply because I wanted to learn.',
  },
  {
    id: 'outside-of-coding',
    title: 'Outside of coding',
    body: 'Outside of coding, I enjoy playing guitar and watching horror movies, especially ones with clever plots that keep me guessing.',
  },
];

export const workFallback = [
  { id: 'tutor', title: 'Programming Tutor', organization: 'CUNY – New York City College of Technology', match: /new york city college|cuny|city tech/i, role: /tutor/i, start: '2026-09', dates: 'September 2026 – Present' },
  { id: 'techstars', title: 'Summer Technical Intern', organization: 'Techstars Anywhere Accelerator', match: /techstars/i, start: '2026-06', dates: 'June 2026 – August 2026' },
  { id: 'residency', title: 'Software Developer Resident', organization: 'Tech Talent Pipeline Residency Program', match: /tech talent pipeline|ttpr|residency/i, start: '2025-06', dates: 'June 2025 – August 2025' },
  { id: 'nawphire', title: 'Junior Software Engineer', organization: 'Nawphire Technology', match: /nawphire/i, start: '2021-01', dates: 'January 2021 – December 2021' },
  { id: 'thtwin', title: 'Software Engineer Intern', organization: 'THtwin Innovation Lab', match: /th\s*twin/i, start: '2020-07', dates: 'July 2020 – December 2020' },
];

export const studyFallback = [
  {
    id: 'bachelor',
    match: /new york city college|cuny|city tech/i,
    title: 'Bachelor’s Degree',
    organization: 'New York City College of Technology – CUNY',
    major: 'Computer Systems Technology',
    gpa: '3.93/4.0',
    courses: ['Data Structures and Algorithms', 'Database Management Systems', 'Object-Oriented Programming', 'Web Development', 'Mobile Development'],
    activities: ['AI Research and Interdisciplinary Club', 'Girls Who Code'],
  },
  {
    id: 'diploma',
    match: /nanyang polytechnic/i,
    title: 'Diploma in Information Technology',
    organization: 'Nanyang Polytechnic',
    major: 'Information Technology',
    gpa: '3.89/4.0',
    courses: ['Data Structures and Algorithms', 'Programming Fundamentals', 'Digital Business'],
    activities: ['SIT – School of Information Technology Club'],
  },
];
