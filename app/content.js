// Every word and link on the page lives here. Add img:'file.jpg' to a project, or a music file/link.
const CONTENT = {
  instagram: 'https://instagram.com/', persona: 'https://persona.cs.com', music: '',
  head: 'I design what your vision feels like.',
  work: ['Front-End Website', 'Motion & CSS', 'Physics Effects', 'Concept Art', 'Website Revival', 'Writing'].map((c, i) => ({ title: 'Project 0' + (i + 1), cat: c })),
  services: ['Front-End & Full-Stack Websites', 'Motion & CSS Animation', 'Physics & Interactive Effects', 'Concept Art & Artworks', 'Website Revival', 'Writing'],
  demos: [1, 2, 3].map(n => ({ title: 'Demo 0' + n, url: '', img: '' })),
  revival: 'Your site feels dead? I bring it back.'
};
