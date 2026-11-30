const projects = [
  { id: 'ism', name: 'ISM Teranga Hub', description: 'Site d’accueil et d’accompagnement des étudiants étrangers qui rejoignent l’ISM à Dakar.', url: 'https://ism-teranga-hub.netlify.app/', web: true },
  { id: 'barro', name: 'Barro Service', description: 'Site de présentation de produits fermiers et artisanaux à Dakar.', url: 'https://barro-service.netlify.app/', web: true },
  { id: 'domaine', name: 'Domaine Lo Carmalhon', status: 'En développement', description: 'Site de présentation d’un gîte en Dordogne, avec galerie et informations pratiques pour le séjour.', url: 'https://domaine-lo-carmalhon.vercel.app/', web: true },
  { id: 'byba', name: 'Byba Business', description: 'Site de présentation de produits cosmétiques et alimentaires artisanaux.', url: 'https://byba-business.netlify.app/', web: true },
  { id: 'brasil', name: 'BrasilBurger', demo: 'https://brasilburger-bye6.onrender.com', description: 'Application de gestion de restauration en Java 17, avec Maven, JDBC et PostgreSQL.', url: 'https://github.com/kinnnisss/BrasilBurgerExam/tree/java/brasilburger-java' },
  { id: 'wallet', name: 'BadWallet', description: 'Application mobile académique en Flutter et Dart pour consulter le solde et l’historique des transactions.', url: 'https://github.com/kinnnisss/examen_flutter_second_semestre_2026' },
];

const defaultContribution = 'J’ai réalisé ce projet seule, avec l’aide d’assistants de code.';
const storageKey = 'kine-lame-portfolio-draft';
const defaultDraft = { featured: 'ism', contributions: {}, images: {} };
let draft;
try {
  draft = JSON.parse(localStorage.getItem(storageKey)) || defaultDraft;
} catch {
  draft = defaultDraft;
}

const featured = document.querySelector('#featured');
const webGrid = document.querySelector('#web-grid');
const academicGrid = document.querySelector('#academic-grid');

function card(project, isFeatured) {
  const article = document.createElement('article');
  article.className = isFeatured ? 'card featured' : 'card';
  const label = project.web ? 'Voir le site' : 'Voir le code';
  article.innerHTML = `
    <figure class="media"></figure>
    <div class="card-body">
      ${isFeatured ? '<p class="eyebrow">En vedette</p>' : ''}
      <h3></h3>
      ${project.status ? '<p class="project-status"></p>' : ''}
      <p class="description"></p>
      <dl class="contribution"><dt>Ma contribution</dt><dd></dd></dl>
      <div class="card-actions">
        <a class="button" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>
        ${project.demo ? '<a class="button demo" target="_blank" rel="noopener noreferrer">Voir la démo <span aria-hidden="true">↗</span></a>' : ''}
      </div>
    </div>`;
  article.querySelector('h3').textContent = project.name;
  if (project.status) article.querySelector('.project-status').textContent = project.status;
  article.querySelector('.description').textContent = project.description;
  article.querySelector('dd').textContent = draft.contributions[project.id] || defaultContribution;
  const button = article.querySelector('.button');
  button.href = project.url;
  button.setAttribute('aria-label', `${label} — ${project.name} (nouvel onglet)`);
  if (project.demo) article.querySelector('.demo').href = project.demo;
  const media = article.querySelector('.media');
  const src = draft.images[project.id] || (project.web || project.demo ? `images/${project.id}.jpg` : '');
  if (src) {
    const link = document.createElement('a');
    link.href = src;
    if (draft.images[project.id]) {
      link.download = `${project.id}.jpg`;
    } else {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    const img = document.createElement('img');
    img.src = src;
    img.alt = `Capture de ${project.name}`;
    img.loading = isFeatured ? 'eager' : 'lazy';
    img.width = 1363;
    img.height = 791;
    link.append(img);
    media.append(link);
  } else {
    media.remove();
  }
  return article;
}

function render() {
  const web = projects.filter(project => project.web);
  const mainProject = web.find(project => project.id === draft.featured) || web[0];
  featured.replaceChildren(card(mainProject, true));
  webGrid.replaceChildren(...web.filter(project => project !== mainProject).map(project => card(project, false)));
  academicGrid.replaceChildren(...projects.filter(project => !project.web).map(project => card(project, false)));
}

const editor = document.querySelector('#editor');
const form = document.querySelector('#draft-form');
const featureSelect = document.querySelector('#feature-select');
const fields = document.querySelector('#editor-fields');
const status = document.querySelector('#save-status');
const saveButton = form.querySelector('[type=submit]');

for (const project of projects) {
  if (project.web) featureSelect.add(new Option(project.name, project.id));
  const field = document.createElement('details');
  field.innerHTML = `
    <summary></summary>
    <label for="contribution-${project.id}">Ma contribution</label>
    <textarea id="contribution-${project.id}" rows="3" maxlength="1000"></textarea>
    <label for="capture-${project.id}">Capture d’écran</label>
    <input id="capture-${project.id}" type="file" accept="image/png,image/jpeg,image/webp">
  `;
  field.querySelector('summary').textContent = project.name;
  fields.append(field);
}

document.querySelector('#open-editor').addEventListener('click', () => {
  form.reset();
  featureSelect.value = draft.featured;
  status.textContent = '';
  for (const project of projects) {
    document.querySelector(`#contribution-${project.id}`).value = draft.contributions[project.id] || defaultContribution;
  }
  editor.showModal();
});
document.querySelector('#close-editor').addEventListener('click', () => editor.close());

async function prepareCapture(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.87);
  } finally {
    bitmap.close();
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  saveButton.disabled = true;
  status.textContent = 'Enregistrement…';
  const next = { featured: featureSelect.value, contributions: {}, images: { ...draft.images } };
  try {
    for (const project of projects) {
      next.contributions[project.id] = document.querySelector(`#contribution-${project.id}`).value.trim();
      const file = document.querySelector(`#capture-${project.id}`).files[0];
      if (file) next.images[project.id] = await prepareCapture(file);
    }
    localStorage.setItem(storageKey, JSON.stringify(next));
    draft = next;
    render();
    editor.close();
  } catch {
    status.textContent = 'Enregistrement impossible. Vérifie le format des captures ou essaie avec des images plus légères.';
  } finally {
    saveButton.disabled = false;
  }
});

render();
