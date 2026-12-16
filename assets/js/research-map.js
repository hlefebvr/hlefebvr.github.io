(() => {
    document.querySelectorAll('.research-map').forEach((map) => {
        const svg = map.querySelector('svg');
        const areas = [...map.querySelectorAll('.research-area')];
        const papers = [...map.querySelectorAll('.research-papers li')];
        const results = map.querySelector('.research-results');
        const status = map.querySelector('.research-map-status');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const mobileSelect = map.querySelector('#research-mobile-select');
        map.querySelector('.research-mobile-controls').hidden = false;
        let selected = [];
        let animation;
        const descriptions = {
            uncertainty: 'Making decisions when future data are unknown. I develop robust optimization models and algorithms that adapt as information becomes available.',
            bilevel: 'Optimizing decisions while anticipating another decision-maker’s response. I develop reformulations and algorithms to solve these nested problems.',
            games: 'Studying decisions made by interacting players. I work on equilibrium models and reformulations that make them easier to solve.',
            explainability: 'Understanding why an optimization model recommends a decision. I develop methods to explain solutions and identify changes that lead to different outcomes.',
            'bilevel uncertainty': 'Anticipating an optimizing decision-maker under uncertainty. I connect robust and bilevel models and develop algorithms for these problems.',
            'bilevel explainability': 'Explaining decisions through nested optimization models. I develop bilevel formulations and algorithms for counterfactual explanations.',
            'explainability uncertainty': 'Explaining decisions made before uncertainty is resolved. I study explanations for first-stage decisions in stochastic optimization.',
            'bilevel explainability uncertainty': 'Explaining decisions under uncertainty using bilevel models. I develop formulations and solution methods for explanations in two-stage stochastic programs.',
            'games uncertainty': 'Studying strategic decisions when information is uncertain. I am interested in robust models of interacting decision-makers.',
            'bilevel games': 'Connecting strategic interactions with leader–follower optimization. I study models in which decisions depend on other players’ responses.',
            'bilevel games uncertainty': 'Combining strategic responses and uncertain data. I am interested in the connections between robust optimization, bilevel models, and games.'
        };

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
            mobileSelect.value = [...fields].sort().join(' ');
            const previousHeight = results.hidden ? 0 : results.getBoundingClientRect().height;
            if (animation) animation.cancel();
            if (!fields.length) {
                selected = [];
                highlight([]);
                status.textContent = '';
                areas.forEach((area) => area.setAttribute('aria-pressed', 'false'));
                if (!results.hidden && !reducedMotion.matches && results.animate) {
                    animation = results.animate([
                        { height: `${previousHeight}px`, opacity: 1 },
                        { height: '0px', opacity: 0 }
                    ], { duration: 240, easing: 'ease-in' });
                    animation.onfinish = () => { results.hidden = true; };
                } else results.hidden = true;
                return;
            }
            selected = fields;
            let count = 0;
            papers.forEach((paper) => {
                paper.hidden = !fields.every((field) => paper.dataset.fields.split(' ').includes(field));
                if (!paper.hidden) count++;
            });
            map.querySelectorAll('.research-paper-group').forEach((group) => {
                group.hidden = !group.querySelector('li:not([hidden])');
            });
            const label = areas.filter((area) => fields.includes(area.dataset.area))
                .map((area) => area.getAttribute('aria-label')).join(' ∩ ');
            map.querySelector('#research-results-title').textContent = label;
            map.querySelector('.research-description').textContent = descriptions[[...fields].sort().join(' ')]
                || fields.map((field) => descriptions[field]).join(' ');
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
        mobileSelect.addEventListener('change', () => select(mobileSelect.value ? mobileSelect.value.split(' ') : []));
        map.querySelector('.research-map-overview').addEventListener('click', (event) => select(fieldsAt(event)));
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
