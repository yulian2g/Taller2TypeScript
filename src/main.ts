import { series } from './data.js';

function tryLoadImage(img: HTMLImageElement, paths: string[], i = 0) {
  if (i >= paths.length) {
    img.style.display = 'none';
    img.src = '';
    console.warn('No se pudo cargar ninguna imagen para:', paths);
    return;
  }
  
  img.onerror = () => {
    console.log('Error cargando:', paths[i]);
    tryLoadImage(img, paths, i + 1);
  };
  
  img.onload = () => { 
    img.style.display = ''; 
    img.onerror = null;
    console.log('Imagen cargada:', paths[i]);
  };
  
  img.src = paths[i];
}

function buildImageCandidates(s: any): string[] {
  const candidates: string[] = [];
  
  if (s.image) {
    candidates.push(s.image);
    candidates.push('./' + s.image);
    candidates.push('../' + s.image);
  }

  const name = String(s.name || '').trim();
  if (name) {
    const extCandidates = ['jpg', 'jpeg', 'png', 'webp'];
    const basePaths = [
      `./assets/imagenes/${name}`,
      `./assets/imagenes/${name.replace(/\s+/g, '_')}`,
      `./assets/imagenes/${name.replace(/\s+/g, '-')}`,
      `./assets/imagenes/${name.toUpperCase()}`,
      `./assets/imagenes/${name.replace(/\s+/g, '_').toUpperCase()}`,
      `../assets/imagenes/${name}`,
      `../assets/imagenes/${name.replace(/\s+/g, '_')}`
    ];
    
    basePaths.forEach(basePath => {
      extCandidates.forEach(ext => {
        candidates.push(`${basePath}.${ext}`);
      });
    });
  }
  
  return Array.from(new Set(candidates));
}

function showDetail(id: number) {
  const s = series.find((x: any) => x.id === id);
  if (!s) return;
  const img = document.getElementById('detail-img') as HTMLImageElement;
  const title = document.getElementById('detail-title') as HTMLElement;
  const desc = document.getElementById('detail-desc') as HTMLElement;
  const link = document.getElementById('detail-link') as HTMLAnchorElement;

  img.style.display = 'none';
  img.src = '';
  if (s.image && (s.image.startsWith('http://') || s.image.startsWith('https://'))) {
    img.onload = () => { img.style.display = ''; img.onerror = null; };
    img.onerror = () => { img.style.display = 'none'; img.src = ''; console.warn('Imagen no cargada:', s.image); };
    img.src = s.image;
  } else {
    const guess = `./assets/imagenes/${s.name}.jpg`;
    img.onload = () => { img.style.display = ''; img.onerror = null; };
    img.onerror = () => { img.style.display = 'none'; img.src = ''; console.warn('Imagen no cargada (fallback):', guess); };
    img.src = guess;
  }

  title.textContent = s.name;
  desc.textContent = s.description ?? '';

  if (s.url) {
    link.href = s.url;
    link.style.display = '';
    link.textContent = s.url;
    link.target = '_blank';
  } else {
    link.style.display = 'none';
    link.textContent = '';
    link.href = '#';
  }
}
function renderTable() {
  const tbody = document.getElementById('series-body') as HTMLTableSectionElement;
  if (!tbody) return;
  tbody.innerHTML = '';

  series.forEach((s: any) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <th scope="row">${s.id}</th>
      <td><a href="#" class="serie-link" data-id="${s.id}">${s.name}</a></td>
      <td>${s.channel}</td>
      <td>${s.seasons}</td>
    `;
    tbody.appendChild(tr);
  });

  const totalSeasons = series.reduce((sum: number, s: any) => sum + s.seasons, 0);
  const avg = series.length ? totalSeasons / series.length : 0;
  const avgStr = Number.isInteger(avg) ? avg.toFixed(0) : avg.toFixed(2);
  const avgContainer = document.getElementById('avg-container') as HTMLDivElement;
  if (avgContainer) {
    avgContainer.innerHTML = `
      <div class="border rounded bg-light p-3">
        <div class="font-weight-bold">Seasons average: ${avgStr}</div>
      </div>
    `;
  }

  document.querySelectorAll('.serie-link').forEach(a => {
    a.addEventListener('click', (ev) => {
      ev.preventDefault();
      const id = Number((ev.currentTarget as HTMLElement).getAttribute('data-id'));
      showDetail(id);
    });
  });

  if (series.length) showDetail(series[0].id);
}

document.addEventListener('DOMContentLoaded', renderTable);