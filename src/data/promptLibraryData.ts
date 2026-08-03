export interface PromptTemplate {
  id: string;
  topic: string; // e.g., "Resume & Job Application", "Children's Book Publishing", etc.
  title: string; // e.g., "ATS-Optimized Technical Resume Generator"
  targetAudience: string; // e.g., "Job seekers, Career Changers, Tech Professionals"
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  promptText: string;
  variables: string[]; // e.g., ["[Target Role]", "[Years of Experience]", "[Key Skills]"]
  tags: string[];
}

export const PROMPT_TOPICS = [
  '📄 Resume & Job Application',
  '📖 Children\'s Book Publishing',
  '💻 Coding & Tech Specs',
  '🎨 Image Generation & Art Cues',
  '📈 Marketing & Copywriting',
  '📱 Social Media & Short Video',
  '📚 Education & Lesson Plans',
  '📊 Research & Business Strategy',
] as const;

export const DEFAULT_PROMPT_LIBRARY: PromptTemplate[] = [
  {
    id: 'prompt-resume-1',
    topic: '📄 Resume & Job Application',
    title: 'ATS-Optimized Technical Resume Generator',
    targetAudience: 'Software Engineers, Developers, Data Analysts, IT Pros',
    level: 'Advanced',
    description: 'Generates a clean, ATS-compliant single-page resume with impact metrics, bulleted accomplishments, and keyword alignment for modern job descriptions.',
    promptText: `Act as an executive career coach and expert ATS resume writer. Help me create a highly targeted, ATS-optimized resume for the following role:

[Target Job Title]: Senior Full-Stack Developer
[Years of Experience]: 5 Years
[Key Skills & Technologies]: React, TypeScript, Node.js, Express, PostgreSQL, Tailwind CSS, AWS
[Job Description Summary]: Looking for a developer to build scalable web applications, lead code reviews, and optimize database queries.

Instructions:
1. Write a compelling 3-sentence Executive Summary highlighting relevant tech stack expertise.
2. Structure the "Professional Experience" section with strong action verbs (e.g., Engineered, Architected, Spearheaded, Optimized) and include quantified metrics (e.g., "Increased page speed by 40%").
3. Create a dedicated "Technical Skills" section grouped by Frontend, Backend, Databases, and Cloud/DevOps.
4. Ensure formatting avoids tables, icons, or complex graphics so ATS scanners score 95%+ match.
5. Provide 3 tailored bullet points highlighting problem-solving achievements.`,
    variables: ['[Target Job Title]', '[Years of Experience]', '[Key Skills]', '[Job Description Summary]'],
    tags: ['Resume', 'ATS', 'Career', 'Tech Jobs', 'Job Search']
  },
  {
    id: 'prompt-resume-2',
    topic: '📄 Resume & Job Application',
    title: 'Career Change & Transferable Skills Resume',
    targetAudience: 'Professionals transitioning into new industries or roles',
    level: 'Intermediate',
    description: 'Highlights transferable leadership, project management, and domain skills when applying for a new industry.',
    promptText: `Act as a senior hiring consultant. Help me craft a hybrid/functional resume to transition from [Current Industry/Role] to [Target Industry/Role].

[Current Role]: Educator / High School Teacher
[Target Role]: Instructional Designer / Corporate Learning Specialist
[Transferable Strengths]: Curriculum design, adult learning principles, public speaking, LMS management, stakeholder communication.

Instructions:
1. Draft a "Career Transition Summary" framing previous experience as a direct asset for the new role.
2. Group experience under 3 key functional skill clusters (e.g., "Curriculum & Program Design", "Technology Integration", "Project Leadership").
3. Translate non-corporate terminology into corporate HR keywords.
4. Draft a 150-word targeted cover letter opening hook.`,
    variables: ['[Current Role]', '[Target Role]', '[Transferable Strengths]'],
    tags: ['Resume', 'Career Transition', 'Cover Letter', 'HR']
  },
  {
    id: 'prompt-resume-3',
    topic: '📄 Resume & Job Application',
    title: 'LinkedIn About & Executive Bio Crafting',
    targetAudience: 'Entrepreneurs, Freelancers, Executives, Job Seekers',
    level: 'Beginner',
    description: 'Creates an engaging 1st-person LinkedIn profile bio that balances professional authority with personal storytelling.',
    promptText: `Write a compelling, professional first-person LinkedIn "About" section for a [Job Title / Profession] specializing in [Specialty / Niche].

Include:
- Hook opening line that captures attention
- Story of how I got into this field and what drives my passion
- Key accomplishments and core expertise
- Call to Action at the end (e.g., "Open to consulting / Let's connect at [Email]")
- 5 strategic hashtags for industry search visibility.`,
    variables: ['[Job Title]', '[Specialty]', '[Email]'],
    tags: ['LinkedIn', 'Bio', 'Personal Brand', 'Networking']
  },
  {
    id: 'prompt-kidlit-1',
    topic: '📖 Children\'s Book Publishing',
    title: '24-Page Kindergarten Storybook Complete Outline',
    targetAudience: 'Self-Publishing KidLit Authors & KDP Creators',
    level: 'Advanced',
    description: 'Generates a page-by-page rhyming or prose manuscript with detailed illustration prompts for AI art tools like Leonardo.ai or Midjourney.',
    promptText: `You are an award-winning children's book author and publisher. Create a complete 24-page kindergarten storybook outline based on the following theme:

[Theme/Concept]: A curious little squirrel named Pip who learns to share his golden acorns.
[Target Age Group]: 3 to 6 years old (Preschool - Kindergarten)
[Tone]: Warm, playful, rhyming stanza format (AABB or ABCB)

Output Requirements:
1. Book Title & Subtitle options (3 choices)
2. Page-by-Page Layout (Pages 1 to 24):
   - Page Number
   - Story Text (2-4 lines of rhyming text per page)
   - Illustration Cue (Detailed scene description for AI image generation, specifying character expression, background setting, lighting, and camera angle).
3. Back Cover Blurb & KDP Keywords (7 search terms).`,
    variables: ['[Theme/Concept]', '[Target Age Group]', '[Tone]'],
    tags: ['Childrens Book', 'KDP', 'Storywriting', 'Illustration Prompts']
  },
  {
    id: 'prompt-kidlit-2',
    topic: '📖 Children\'s Book Publishing',
    title: 'Character Design & Turnaround Prompt Sheet',
    targetAudience: 'Authors working with AI illustrators',
    level: 'Intermediate',
    description: 'Ensures character visual consistency across full book chapters by drafting structured character specs.',
    promptText: `Create a comprehensive AI Image Generation Master Character Sheet for a storybook protagonist.

[Character Name]: Barnaby the Bear
[Species/Appearance]: Friendly round grizzly bear wearing a bright yellow raincoat and blue boots
[Art Style]: 3D Pixar digital animation render, soft studio lighting, cute expressive features, white background

Provide:
1. Master Character Prompt (front view)
2. Side Profile Prompt
3. 3 Emotion Variant Prompts (Happy, Surprised, Thinking)
4. Consistent Negative Prompts (e.g., no extra limbs, no realistic photographic bear, no scary teeth).`,
    variables: ['[Character Name]', '[Appearance]', '[Art Style]'],
    tags: ['Character Design', 'Leonardo.ai', 'Illustration', 'Consistency']
  },
  {
    id: 'prompt-code-1',
    topic: '💻 Coding & Tech Specs',
    title: 'Full-Stack Feature Specification & Architecture',
    targetAudience: 'Software Engineers, Full-Stack Developers, Product Owners',
    level: 'Advanced',
    description: 'Translates a natural language feature request into TypeScript interfaces, database schemas, and Express API route handlers.',
    promptText: `Act as a Principal Software Architect. Write a complete technical design specification for the following feature:

[Feature Name]: Real-Time Bookmark & Favorite System
[Tech Stack]: React 18, TypeScript, Tailwind CSS, Express, Firestore / PostgreSQL

Include:
1. TypeScript Interface definition for the data model
2. Firestore / SQL schema definition with index recommendations
3. Express REST API endpoints specification (GET, POST, DELETE) with error handling
4. React custom hook code (\`useFavorites\`) with optimist UI updates
5. Edge cases and performance considerations.`,
    variables: ['[Feature Name]', '[Tech Stack]'],
    tags: ['Architecture', 'TypeScript', 'API Design', 'React']
  },
  {
    id: 'prompt-art-1',
    topic: '🎨 Image Generation & Art Cues',
    title: 'Storybook Vector Illustration Master Prompt',
    targetAudience: 'Designers, KDP Creators, Illustrators',
    level: 'Intermediate',
    description: 'Produces clean, high-resolution children\'s vector illustrations suitable for printing.',
    promptText: `A vibrant children's storybook vector illustration of [Scene Description], flat color palette, smooth pastel gradients, clean crisp lines, whimsical fairytale style, soft cinematic rim lighting, highly detailed 8k resolution, vector art style --no shadows, photorealism, dark scary tones --ar 4:3`,
    variables: ['[Scene Description]'],
    tags: ['Vector', 'Leonardo.ai', 'Midjourney', 'Storybook']
  },
  {
    id: 'prompt-mktg-1',
    topic: '📈 Marketing & Copywriting',
    title: 'High-Converting Product Launch Email Sequence',
    targetAudience: 'Marketers, E-commerce Sellers, Authors',
    level: 'Intermediate',
    description: 'Drafts a 3-part automated email nurture sequence (Teaser, Launch Day, Last Chance).',
    promptText: `Act as a direct-response copywriter. Write a 3-part email launch sequence for [Product Name].

[Product Description]: An interactive digital activity book bundle for kids aged 4-8.
[Target Audience]: Busy parents, homeschoolers, and early childhood educators.
[Special Offer]: 40% OFF launch week discount ($12 instead of $20).

Deliverable:
- Email 1 (Teaser - 2 days before): Curiosity hook & problem awareness
- Email 2 (Launch Day): Benefit breakdown, social proof, clear CTA button
- Email 3 (Urgency - Last 6 hours): Scarcity angle & quick FAQ list.`,
    variables: ['[Product Name]', '[Target Audience]', '[Special Offer]'],
    tags: ['Email Marketing', 'Copywriting', 'Sales', 'Launch']
  }
];
