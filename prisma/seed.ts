import { PrismaClient, Difficulty } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
async function main() {
  const courses = [
    { title: 'Web Development Foundations', slug: 'web-development-foundations', category: 'Web Development', difficulty: Difficulty.BEGINNER, description: 'Build a strong foundation in HTML, CSS, JavaScript, and modern web concepts.', modules: [{ title: 'Getting started with the web', lessons: ['How the web works', 'HTML structure and semantics'] }, { title: 'Styling and interaction', lessons: ['CSS layout essentials', 'JavaScript fundamentals'] }] },
    { title: 'Python for Practical Problem Solving', slug: 'python-practical-problem-solving', category: 'Programming', difficulty: Difficulty.BEGINNER, description: 'Learn Python through approachable exercises and small practical programs.', modules: [{ title: 'Python essentials', lessons: ['Values and variables', 'Control flow'] }] },
    { title: 'Introduction to Artificial Intelligence', slug: 'introduction-to-ai', category: 'Artificial Intelligence', difficulty: Difficulty.INTERMEDIATE, description: 'Explore core AI concepts, responsible use, and the foundations of machine learning.', modules: [{ title: 'AI concepts', lessons: ['What is artificial intelligence?', 'Data, models, and evaluation'] }] }
  ];
  for (const item of courses) {
    const categorySlug=item.category.toLowerCase().replaceAll(' ','-');
    const category=await prisma.courseCategory.upsert({where:{slug:categorySlug},update:{},create:{name:item.category,slug:categorySlug}});
    const course = await prisma.course.upsert({ where: { slug: item.slug }, update: {categoryId:category.id}, create: { title: item.title, slug: item.slug, category: item.category, categoryId:category.id, difficulty: item.difficulty, description: item.description, published: true } });
    for (const [mi, mod] of item.modules.entries()) {
      const module = await prisma.courseModule.upsert({ where: { courseId_sortOrder: { courseId: course.id, sortOrder: mi } }, update: {}, create: { courseId: course.id, title: mod.title, sortOrder: mi } });
      for (const [li, title] of mod.lessons.entries()) await prisma.lesson.upsert({ where: { moduleId_sortOrder: { moduleId: module.id, sortOrder: li } }, update: {}, create: { moduleId: module.id, title, sortOrder: li, content: `Welcome to ${title}. This lesson content is a starter resource for the SkillLoop course.` } });
    }
    const quizExists=await prisma.quiz.findFirst({where:{courseId:course.id,title:'Course Checkpoint'}});
    if(!quizExists)await prisma.quiz.create({data:{courseId:course.id,title:'Course Checkpoint',description:'A short self-check to reinforce the core ideas.',questions:{create:[{prompt:`What is a good way to approach learning ${item.category}?`,type:'MCQ',options:['Practice a concept and apply it','Skip every exercise','Memorize without context'],correctAnswer:'Practice a concept and apply it',explanation:'Active practice helps turn new ideas into usable skills.',sortOrder:0},{prompt:'When an example does not work as expected, what is a useful first step?',type:'MCQ',options:['Inspect the assumptions and reproduce the issue','Delete the project immediately','Ignore the result'],correctAnswer:'Inspect the assumptions and reproduce the issue',explanation:'A reproducible problem is easier to investigate and learn from.',sortOrder:1}]}}});
  }
  const achievements = [
    {slug:'first-course-completed',name:'First Course Completed',description:'Finished your first learning path.',icon:'graduation-cap',xpReward:100},
    {slug:'first-project-created',name:'First Project Created',description:'Turned an idea into a collaborative project.',icon:'folder-plus',xpReward:50},
    {slug:'first-project-completed',name:'First Project Completed',description:'Helped your team finish a project.',icon:'trophy',xpReward:150},
    {slug:'community-contributor',name:'Community Contributor',description:'Shared a question or helpful reply with the community.',icon:'messages-square',xpReward:25},
    {slug:'consistent-learner',name:'Consistent Learner',description:'Made steady progress in your learning.',icon:'flame',xpReward:75},
    {slug:'seven-day-streak',name:'7-Day Learning Streak',description:'Learned on seven consecutive days.',icon:'flame',xpReward:100},
    {slug:'thirty-day-streak',name:'30-Day Learning Streak',description:'Learned on thirty consecutive days.',icon:'flame',xpReward:300}
  ];
  for (const achievement of achievements) await prisma.achievement.upsert({where:{slug:achievement.slug},update:{},create:achievement});
  const categories=['Programming','Web Development','Artificial Intelligence','Database','Networking','Career'];
  for (const name of categories) await prisma.courseCategory.upsert({where:{slug:name.toLowerCase().replaceAll(' ','-')},update:{},create:{name,slug:name.toLowerCase().replaceAll(' ','-')}});
  console.log('Seeded starter courses, categories, lessons, and achievements.');
}
main().finally(() => prisma.$disconnect());
