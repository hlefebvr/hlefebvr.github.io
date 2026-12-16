(() => {
    document.querySelectorAll('.research-map').forEach((map) => {
        const svg = map.querySelector('svg');
        const areas = [...map.querySelectorAll('.research-area')];
        const papers = [...map.querySelectorAll('.research-papers li')];
        const results = map.querySelector('.research-results');
        const status = map.querySelector('.research-map-status');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let selected = [];
        let animation;

        const highlight = (fields) => areas.forEach((area) => {
            area.classList.toggle('is-muted', fields.length > 0 && !fields.includes(area.dataset.area));
            area.classList.toggle('is-highlighted', fields.includes(area.dataset.area));
        });
        // Transform the pointer into each animated circle's own coordinate system.
        // Test every circle so overlapping regions select all the intersecting fields.
        const fieldsAt = (event) => areas.filter((area) => {
            const circle = area.querySelector('circle');
            const matrix = circle.getScreenCTM();
            if (!matrix) return false;
            const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
            return Math.hypot(point.x - circle.cx.baseVal.value, point.y - circle.cy.baseVal.value) <= circle.r.baseVal.value;
        }).map((area) => area.dataset.area);

        const select = (fields) => {
            if (!fields.length) return;
            const previousHeight = results.hidden ? 0 : results.getBoundingClientRect().height;
            if (animation) animation.cancel();
            selected = fields;
            let count = 0;
            papers.forEach((paper) => {
                paper.hidden = !fields.every((field) => paper.dataset.fields.split(' ').includes(field));
                if (!paper.hidden) count++;
            });
            const label = areas.filter((area) => fields.includes(area.dataset.area))
                .map((area) => area.getAttribute('aria-label')).join(' ∩ ');
            map.querySelector('#research-results-title').textContent = label;
            map.querySelector('.research-empty').hidden = count > 0;
            status.textContent = `${count} ${count === 1 ? 'paper' : 'papers'} · ${label}`;
            areas.forEach((area) => area.setAttribute('aria-pressed', String(fields.includes(area.dataset.area))));
            highlight(fields);
            results.hidden = false;
            if (!reducedMotion.matches && results.animate) {
                animation = results.animate([
                    { height: `${previousHeight}px`, opacity: 0.3 },
                    { height: `${results.getBoundingClientRect().height}px`, opacity: 1 }
                ], { duration: 320, easing: 'ease-out' });
            }
        };
        svg.addEventListener('click', (event) => select(fieldsAt(event)));
        svg.addEventListener('pointermove', (event) => {
            if (event.pointerType !== 'touch') highlight(fieldsAt(event));
        });
        svg.addEventListener('pointerleave', () => highlight(selected));
        areas.forEach((area) => {
            area.addEventListener('keydown', (event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                const field = area.dataset.area;
                const fields = event.shiftKey
                    ? (selected.includes(field) ? selected.filter((item) => item !== field) : [...selected, field])
                    : [field];
                select(fields.length ? fields : [field]);
            });
        });
    });
})();
