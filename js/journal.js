(function () {
    const listView = document.getElementById('journalListView');
    const articleView = document.getElementById('journalArticleView');
    const grid = document.getElementById('journalGrid');
    const emptyState = document.getElementById('journalEmpty');
    const filterContainer = document.getElementById('journalFilters');
    const countLabel = document.getElementById('journalCount');

    const articleMeta = document.getElementById('journalArticleMeta');
    const articleTitle = document.getElementById('journalArticleTitle');
    const articleSubtitle = document.getElementById('journalArticleSubtitle');
    const articleCover = document.getElementById('journalArticleCover');
    const articleCoverImg = document.getElementById('journalArticleCoverImg');
    const articleBody = document.getElementById('journalArticleBody');
    const backBtn = document.getElementById('journalBackBtn');
    const bottomBackBtn = document.getElementById('journalBottomBackBtn');

    const posts = Array.isArray(window.JOURNAL_POSTS) ? window.JOURNAL_POSTS : [];
    const baseTitle = 'Journal | Muhamad Ihlal';
    let activeTag = 'Semua';

    const escapeHtml = (str) =>
        String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

    const getTags = () => {
        const unique = new Set(['Semua']);
        posts.forEach((post) => {
            if (post.tag) unique.add(post.tag);
        });
        return Array.from(unique);
    };

    const renderFilters = () => {
        if (!filterContainer) return;
        const tags = getTags();

        filterContainer.innerHTML = tags
            .map((tag) => {
                const isActive = tag === activeTag;
                return `<button type="button" class="journal-filter-btn${isActive ? ' is-active' : ''}" data-tag="${escapeHtml(tag)}" aria-pressed="${isActive}">${escapeHtml(tag)}</button>`;
            })
            .join('');

        filterContainer.querySelectorAll('.journal-filter-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeTag = btn.dataset.tag || 'Semua';
                renderFilters();
                renderPosts();
            });
        });
    };

    const renderBlock = (block) => {
        if (block && typeof block === 'object' && block.type === 'quote') {
            return `<blockquote>${escapeHtml(block.text)}</blockquote>`;
        }
        const text = typeof block === 'string' ? block : (block && block.text) || '';
        return text.trim() ? `<p>${escapeHtml(text)}</p>` : '';
    };

    const showListView = (updateHash = true) => {
        if (articleView) articleView.hidden = true;
        if (listView) listView.hidden = false;
        document.title = baseTitle;

        if (updateHash && window.location.hash) {
            history.pushState(null, '', `${window.location.pathname}${window.location.search}`);
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
    };

    const showArticleView = (post, updateHash = true) => {
        if (!post || !articleView || !listView) return;

        const metaParts = [post.date, post.tag ? `#${post.tag.toLowerCase()}` : '', post.readTime].filter(Boolean);
        if (articleMeta) articleMeta.textContent = metaParts.join(' · ');
        if (articleTitle) articleTitle.textContent = post.title || '';

        if (articleSubtitle) {
            if (post.subtitle) {
                articleSubtitle.textContent = post.subtitle;
                articleSubtitle.hidden = false;
            } else {
                articleSubtitle.textContent = '';
                articleSubtitle.hidden = true;
            }
        }

        if (articleCover && articleCoverImg) {
            if (post.cover) {
                articleCoverImg.src = post.cover;
                articleCoverImg.alt = post.coverAlt || post.title || 'Cover tulisan';
                articleCover.hidden = false;
            } else {
                articleCoverImg.src = '';
                articleCover.hidden = true;
            }
        }

        if (articleBody) {
            const blocks = Array.isArray(post.content)
                ? post.content
                : String(post.content || post.excerpt || '').split(/\n\n+/);
            articleBody.innerHTML = blocks.map(renderBlock).join('');
        }

        listView.hidden = true;
        articleView.hidden = false;
        document.title = `${post.title} | Muhamad Ihlal`;

        if (updateHash && post.id && window.location.hash !== `#${post.id}`) {
            window.location.hash = post.id;
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
    };

    const syncViewFromHash = () => {
        const slug = window.location.hash.replace(/^#/, '').trim();
        if (!slug) {
            showListView(false);
            return;
        }
        const matched = posts.find((post) => post.id === slug);
        if (matched) {
            showArticleView(matched, false);
        } else {
            showListView(false);
        }
    };

    const renderPosts = () => {
        if (!grid || !emptyState) return;

        const filtered = activeTag === 'Semua'
            ? posts
            : posts.filter((post) => post.tag === activeTag);

        if (countLabel) {
            countLabel.textContent = `${filtered.length} tulisan`;
        }

        if (filtered.length === 0) {
            grid.innerHTML = '';
            grid.hidden = true;
            emptyState.hidden = false;
            return;
        }

        grid.hidden = false;
        emptyState.hidden = true;

        grid.innerHTML = filtered
            .map((post, idx) => {
                const num = String(idx + 1).padStart(2, '0');
                const tag = post.tag ? `#${post.tag.toLowerCase()}` : '#note';
                const hasCover = Boolean(post.cover);
                const coverHtml = hasCover
                    ? `
                        <div class="note-card-cover">
                            <img src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.coverAlt || post.title)}" loading="lazy" decoding="async" />
                        </div>
                    `
                    : '';

                return `
                    <article class="note-card${hasCover ? ' has-cover' : ''}" tabindex="0" role="button" data-post-index="${idx}"
                        aria-label="Baca tulisan ${escapeHtml(post.title)}">
                        ${coverHtml}
                        <div class="note-card-body">
                            <div>
                                <div class="note-card-top">
                                    <span class="note-card-tag">${escapeHtml(tag)}</span>
                                    <span class="note-card-num">${num}</span>
                                </div>
                                <h2 class="note-card-title">${escapeHtml(post.title)}</h2>
                                <p class="note-card-excerpt">${escapeHtml(post.excerpt)}</p>
                            </div>
                            <div class="note-card-footer">
                                <span>${escapeHtml(post.date || '')}${post.readTime ? ` · ${escapeHtml(post.readTime)}` : ''}</span>
                                <span class="note-card-read">
                                    Baca <i class="fa-solid fa-arrow-right text-[10px]" aria-hidden="true"></i>
                                </span>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join('');

        grid.querySelectorAll('.note-card').forEach((card) => {
            const idx = Number(card.dataset.postIndex);
            const post = filtered[idx];
            card.addEventListener('click', () => showArticleView(post));
            card.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    showArticleView(post);
                }
            });
        });
    };

    if (backBtn) {
        backBtn.addEventListener('click', () => showListView(true));
    }

    if (bottomBackBtn) {
        bottomBackBtn.addEventListener('click', () => showListView(true));
    }

    document.querySelectorAll('nav a[href="journal.html"], .mobile-panel a[href="journal.html"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            if (articleView && !articleView.hidden) {
                event.preventDefault();
                showListView(true);
            }
        });
    });

    window.addEventListener('hashchange', syncViewFromHash);

    renderFilters();
    renderPosts();
    syncViewFromHash();
})();
