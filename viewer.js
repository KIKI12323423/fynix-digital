
/* FYNIX DIGITAL — PROJECT VIEWER */

const projects = {

    razryad: {
        title: 'РАЗРЯД',
        url: './projects/razryad/index.html'
    },

    icebuks: {
        title: 'iceBuks Coffee',
        url: './projects/icebuks/index.html'
    }

};

const viewer = document.getElementById('project-viewer');
const frame = document.getElementById('project-frame');
const title = document.getElementById('viewer-title');
const loading = document.getElementById('viewer-loading');

const closeButton = document.getElementById('viewer-close');
const expandButton = document.getElementById('viewer-expand');

let previousFocus = null;


/* OPEN PROJECT */

function openProject(projectId, trigger) {

    const project = projects[projectId];

    if (!project) {
        console.error('Project not found:', projectId);
        return;
    }

    if (!viewer || !frame || !title) {
        console.error('Project viewer HTML is missing.');
        return;
    }

    if (viewer.open) return;

    previousFocus = trigger;

    title.textContent = project.title;
    frame.title = project.title;

    if (loading) loading.hidden = false;

    frame.src = new URL(
        project.url,
        document.baseURI
    ).href;

    viewer.classList.remove('is-expanded');

    expandButton?.setAttribute('aria-pressed', 'false');

    expandButton?.setAttribute(
        'aria-label',
        'Expand project window'
    );

    viewer.showModal();

    document.body.classList.add('modal-open');

    document.dispatchEvent(
        new Event('fynix:modal-open')
    );

    console.log('Opened project:', projectId);
}


/* MAKE THE ENTIRE CARD CLICKABLE */

document.addEventListener('click', event => {

    if (!(event.target instanceof Element)) return;

    const card = event.target.closest('.project-card');

    if (event.target.closest('.project-case-link')) return;

    if (!card) return;

    const button = card.querySelector('[data-project]');

    if (!button || button.disabled) return;

    openProject(
        button.dataset.project,
        button
    );

});


frame?.addEventListener('load', () => {
    if (frame.src !== 'about:blank' && loading) loading.hidden = true;
});

/* CLOSE PROJECT */

closeButton?.addEventListener('click', () => {

    viewer?.close();

});


/* EXPAND PROJECT */

expandButton?.addEventListener('click', () => {

    if (!viewer) return;

    const expanded = viewer.classList.toggle(
        'is-expanded'
    );

    expandButton.setAttribute(
        'aria-pressed',
        String(expanded)
    );

    expandButton.setAttribute(
        'aria-label',
        expanded
            ? 'Restore project window'
            : 'Expand project window'
    );

});


/* CLEANUP AFTER CLOSING */

viewer?.addEventListener('close', () => {

    frame.src = 'about:blank';
    if (loading) loading.hidden = true;

    viewer.classList.remove('is-expanded');

    document.body.classList.remove('modal-open');

    if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
    }

    previousFocus = null;

});

console.log('FYNIX — Independent project viewer ready.');

