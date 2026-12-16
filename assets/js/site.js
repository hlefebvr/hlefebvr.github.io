document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#content table').forEach((table) => {
        if (table.parentElement.classList.contains('table-div')) return;
        const wrapper = document.createElement('div');
        wrapper.className = 'table-div';
        table.before(wrapper);
        wrapper.append(table);
    });
    document.querySelectorAll('.nav-menu a').forEach((link) => {
        const url = new URL(link.href);
        if (url.origin === location.origin &&
            (url.pathname === location.pathname || (url.pathname === '/' && location.pathname === '/index.html'))) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });
    if (window.hljs) window.hljs.highlightAll();
});
