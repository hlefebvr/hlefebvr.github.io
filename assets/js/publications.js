(() => {
    const tools = document.querySelector('.publication-tools');
    if (!tools) return;
    const input = document.querySelector('#publication-search');
    const buttons = [...tools.querySelectorAll('[data-field]')];
    const papers = [...document.querySelectorAll('#publication-results li[data-search]')];
    const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let field = 'all';
    const filter = () => {
        const terms = normalize(input.value).trim().split(/\s+/).filter(Boolean);
        let count = 0;
        papers.forEach((paper) => {
            paper.hidden = !(terms.every((term) => normalize(paper.dataset.search).includes(term)) &&
                (field === 'all' || paper.dataset.fields.split(' ').includes(field)));
            if (!paper.hidden) count++;
        });
        document.querySelectorAll('.publication-year, .publication-section').forEach((group) => {
            group.hidden = !group.querySelector('li[data-search]:not([hidden])');
        });
        // Keep numbering continuous within each publication section after filtering.
        document.querySelectorAll('.publication-section').forEach((section) => {
            let number = 1;
            section.querySelectorAll('li[data-search]:not([hidden])').forEach((paper) => {
                paper.dataset.number = number++;
            });
        });
        tools.querySelector('.publication-status').textContent = `${count} of ${papers.length} publications`;
        document.querySelector('.publication-empty').hidden = count !== 0;
        buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.field === field)));
    };
    buttons.forEach((button) => button.addEventListener('click', () => { field = button.dataset.field; filter(); }));
    input.addEventListener('input', filter);
    tools.hidden = false;
    filter();

    document.querySelectorAll('.copy-bibtex').forEach((button) => {
        const source = button.parentElement.querySelector('.paper-bibtex');
        if (!source) return;
        button.hidden = false;
        button.addEventListener('click', async () => {
            const status = document.querySelector('.citation-status');
            try {
                const parsed = window.BibtexGenerator.parseBibTex(source.value);
                delete parsed.fields.x_month;
                const citation = window.BibtexGenerator.formatBibTex(parsed);
                try {
                    await navigator.clipboard.writeText(citation);
                    button.textContent = 'Copied';
                    status.textContent = 'BibTeX copied to clipboard.';
                    setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 2000);
                } catch (_) {
                    // A selectable citation works on file:// previews and when clipboard access is denied.
                    source.hidden = false;
                    source.readOnly = true;
                    source.value = citation;
                    source.setAttribute('aria-label', `BibTeX for ${button.dataset.title}`);
                    source.focus();
                    source.select();
                    status.textContent = 'Select and copy the BibTeX below the paper.';
                }
            } catch (_) { status.textContent = 'This citation could not be formatted. Please use the paper’s source link.'; }
        });
    });
})();
