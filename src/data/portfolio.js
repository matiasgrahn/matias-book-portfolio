const base = import.meta.env.BASE_URL;
const asset = (path) => `${base}assets/${path}`;

export const portfolioAssets = {
  portrait: asset('images/profiilikuva.jpg'),
  thesisDiagram: asset('images/Picture1.png'),
  locationMap: asset('images/helsinki.png'),
  powershellDemo: asset('demos/Animaatio.gif'),
  modbusDemo: asset('demos/modbus_animaatio.gif'),
  chatbotDemo: asset('demos/chatbot_animaatio.gif'),
  powershellCode: asset('code/IT-diagnostiikka.ps1'),
  cvFi: asset('documents/CV_MatiasGrahn_2026_FI.pdf'),
  cvEn: asset('documents/CV_MatiasGrahn_2026_EN.pdf'),
};

export const archivedProjects = [
  {
    sketch: 'cloud',
    title: 'Hybrid Cloud Integration',
    description: 'A technical showcase of bridging on-premises OT/IT data with Azure infrastructure via a secure P2S VPN tunnel.',
    tags: ['Azure', 'Hybrid Cloud', 'Networking'],
    link: 'https://github.com/matiasgrahn/Azure-Hybrid-Cloud-Integration-SQL-Data-Pipeline',
  },
  {
    sketch: 'server',
    title: 'Windows Server Lab',
    description: 'Windows Server 2022 deployment, Active Directory administration, and Group Policy (GPO) configuration.',
    tags: ['AD DS', 'Windows Server 2022', 'Networking'],
    link: 'https://github.com/matiasgrahn/AD-DS-Lab',
  },
  {
    sketch: 'identity',
    title: 'Microsoft Entra ID Administration',
    description: 'Managing cloud-based identity and access solutions using Microsoft Entra ID. Expertise includes user management, group policies, and securing cloud environments with modern identity governance.',
    tags: ['Microsoft Entra ID', 'IAM', 'Cloud Admin'],
    link: 'https://github.com/matiasgrahn/Azure-Cloud-Identity-management-lab',
  },
  {
    sketch: 'vault',
    title: 'C++ Crypt Vault',
    description: 'A Dear ImGui-based graphical user interface and bit-level file encryption project.',
    tags: ['C++', 'UI', 'Security'],
    link: 'https://github.com/matiasgrahn/MG---Crypt---Vault',
  },
  {
    sketch: 'timer',
    title: 'Tabata Styled Mobile Application',
    description: 'A modern Android training application built with Jetpack Compose. The project emphasizes a seamless user experience (UX) and high-level technical polish.',
    tags: ['Android Development', 'Jetpack Compose', 'UI/UX'],
    link: 'https://github.com/matiasgrahn/Tabata-Timer-Android',
  },
  {
    sketch: 'book',
    title: 'Professional Portfolio',
    description: 'My goal is to keep this portfolio as a living document of my skills and to practically explore how different components and interfaces can be seamlessly integrated to work together.',
    tags: ['HTML', 'CSS', 'JavaScript', 'React'],
    link: 'https://github.com/matiasgrahn/matiasgrahn.github.io',
  },
];

const pages = [
  {
    type: 'cover',
    kicker: 'FIELD NOTES / 2026',
    title: 'MATIAS GRAHN',
    role: 'IT ENGINEER',
    subtitle: 'Embedded Systems  •  Cybersecurity  •  IT Solutions',
    tagline: 'Building secure and reliable technology',
  },
  {
    type: 'about',
    title: 'About Me',
    paragraphs: [
      'Welcome to my profile! I have graduated from Vaasa University of Applied Sciences with a bachelor’s degree in Information Technology.',
      'My expertise lies at the intersection of Information Technology, Systems Engineering, and Physical Technology. I have done my Bachelor’s thesis on the cybersecurity of industrial buses (Modbus/CAN-bus). My technical background and experience with physical hardware provide me with a deep understanding of complex system architectures.',
      'I am looking for a challenging role where I can utilize my analytical problem-solving skills and my ability to efficiently tackle diverse technical tasks.',
    ],
    education: [
      { title: 'Information Technology', school: 'Vaasa University of Applied Sciences', date: 'Graduate' },
    ],
    interests: ['Bouldering', 'Coding projects', 'Gaming', 'Continuous learning'],
    image: portfolioAssets.portrait,
  },
  {
    type: 'profile',
    title: 'Technical Profile',
    lead: 'Fresh IT Engineer | Multi-skilled Tech Enthusiast',
    paragraphs: [
      'My background combines information technology, systems engineering, and physical technology. I enjoy learning how complex systems fit together, from hardware and networks to software and security.',
      'I am looking for a challenging role where I can use analytical problem-solving and take on a broad range of technical tasks.',
    ],
    note: 'Based in Helsinki, Finland',
    image: portfolioAssets.locationMap,
  },
  {
    type: 'skills',
    title: 'Skills & Expertise',
    skills: [
      { icon: '⌘', title: 'IT Knowledge', text: 'Troubleshooting, hardware, networking, and cybersecurity.' },
      { icon: '⌁', title: 'Technologies', text: 'JavaScript, HTML/CSS, C++, Python, and Modbus.' },
      { icon: '⚙', title: 'Other Skills', text: 'Project management, teamwork, and technical documentation.' },
      { icon: '✳', title: 'Interests', text: 'Bouldering, coding projects, gaming, and continuous learning.' },
    ],
  },
  {
    type: 'thesis',
    title: 'Cybersecurity in Embedded Systems',
    subtitle: 'Thesis (2026)  •  Case study of industrial protocols: Modbus & CAN-bus',
    paragraphs: [
      'My research focuses on securing industrial environments. I use a self-developed visualization of the Purdue Model (PERA) to illustrate why network segmentation matters in embedded systems.',
      'The work examines CAN-bus and Modbus RTU at the basic-control level, Modbus TCP between SCADA workstations and HMI devices, and the role of an industrial DMZ and jump servers in secure remote management.',
      'The thesis turns theory into practical recommendations for configuring firewalls to limit lateral movement between IT and production networks.',
    ],
    image: portfolioAssets.thesisDiagram,
    link: 'https://www.theseus.fi/handle/10024/918295',
  },
  {
    type: 'project',
    title: 'Projects',
    projectTitle: 'Industrial Data Collector & Visualizer',
    description: 'A Python-based solution developed for harvesting and visualizing real-time industrial data.',
    tags: ['Python', 'Modbus', 'Industry'],
    link: 'https://github.com/matiasgrahn/modbus-logger-python',
    demo: 'modbus-data',
    live: 'modbus',
  },
  {
    type: 'project',
    title: 'PowerShell Diagnostics',
    description: 'A PowerShell-based tool designed to assist IT support by automating diagnostic tasks. It retrieves system uptime, update status, and network connectivity details in a single execution.',
    tags: ['PowerShell', 'Automation', 'IT support'],
    code: true,
    demo: 'powershell',
    live: 'status',
  },
  { type: 'archive', title: 'Project Archive' },
  {
    type: 'contact',
    title: 'Get in Contact',
    description: 'Do you have any questions about my thesis, or would you like to discuss potential career opportunities?',
    email: 'matiasgrahn@hotmail.com',
    phone: '050 353 6651',
  },
  {
    type: 'documents',
    title: 'Documents & Connections',
    location: 'Helsinki, Finland',
    links: [
      { label: 'Curriculum Vitae (English)', file: portfolioAssets.cvEn },
      { label: 'Curriculum Vitae (Finnish)', file: portfolioAssets.cvFi },
    ],
    socials: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/matias-grahn-a0008a282' },
      { label: 'GitHub', href: 'https://github.com/matiasgrahn' },
    ],
  },
  {
    type: 'closing',
    title: 'Build what matters.',
    subtitle: 'MATIAS GRAHN  •  IT ENGINEER  •  HELSINKI, FINLAND',
  },
];

// The front cover is unnumbered. The back cover closes the numbered sequence.
export const pageCount = pages.length - 1;
export const portfolioPages = pages.map((page, index) => ({
  ...page,
  folio: index ? String(index).padStart(2, '0') : 'MG',
  section: index ? `${String(index).padStart(2, '0')} / ${pageCount}` : '',
}));

// Documents now occupy the inside back cover opposite the contact form.
export const bookPages = [
  portfolioPages[0],
  { type: 'endpaper', side: 'front', title: 'Inside front cover' },
  ...portfolioPages.slice(1),
];

export const chatDemos = {
  skills: {
    question: 'What are Matias’s strongest technical skills?',
    answer: 'Matias specializes in the intersection of IT infrastructure, networking, and cybersecurity. His hands-on experience covers Windows Server (AD DS/GPO), Microsoft Entra ID, Azure hybrid networking, PowerShell/Python automation, and industrial protocol security (Modbus & CAN-bus).',
  },
  cloud: {
    question: 'Tell me about the Hybrid Cloud Integration project.',
    answer: 'Matias connected an on-premises environment and SQL data flow with Azure infrastructure via a Point-to-Site (P2S) VPN tunnel, demonstrating hybrid cloud architecture, secure data transfer, and system integration.',
  },
  architecture: {
    question: 'How does this AI assistant work?',
    answer: 'The assistant can connect to a local Node.js backend proxy so API keys stay out of the browser. On the public static portfolio, these built-in examples demonstrate the conversation without requiring a live backend.',
  },
};
