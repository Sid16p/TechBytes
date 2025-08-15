// Main JavaScript functionality for the tech blog
class TechBlog {
    constructor() {
        this.articles = window.articles || [];
        this.filteredArticles = [...this.articles];
        this.currentCategory = 'all';
        this.currentPage = 1;
        this.articlesPerPage = 8;
        this.searchQuery = '';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupThemeToggle();
        this.setupScrollToTop();
        this.setupLazyLoading();
        this.renderArticles();
        this.setupCarouselAutoplay();
    }

    setupEventListeners() {
        // Category filter badges
        document.querySelectorAll('.category-badge').forEach(badge => {
            badge.addEventListener('click', (e) => {
                e.preventDefault();
                const category = badge.dataset.category;
                this.filterByCategory(category);
            });
        });

        // Category filter dropdown and sidebar
        document.querySelectorAll('.category-filter').forEach(filter => {
            filter.addEventListener('click', (e) => {
                e.preventDefault();
                const category = filter.dataset.category;
                this.filterByCategory(category);
            });
        });

        // Search functionality
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');
        const clearSearch = document.getElementById('clearSearch');

        searchInput.addEventListener('input', this.debounce((e) => {
            this.searchArticles(e.target.value);
        }, 300));

        searchBtn.addEventListener('click', () => {
            this.searchArticles(searchInput.value);
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchArticles(e.target.value);
            }
        });

        if (clearSearch) {
            clearSearch.addEventListener('click', () => {
                this.clearSearch();
            });
        }

        // Load more button
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.loadMoreArticles();
            });
        }

        // Navbar scroll effect
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.navbar');
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    setupThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        const themeIcon = document.getElementById('themeIcon');
        const html = document.documentElement;

        // Load saved theme or default to light
        const savedTheme = localStorage.getItem('theme') || 'light';
        html.setAttribute('data-bs-theme', savedTheme);
        this.updateThemeIcon(savedTheme, themeIcon);

        themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-bs-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            
            html.setAttribute('data-bs-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            this.updateThemeIcon(newTheme, themeIcon);
        });
    }

    updateThemeIcon(theme, icon) {
        icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    setupScrollToTop() {
        const scrollToTopBtn = document.getElementById('scrollToTop');
        
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollToTopBtn.classList.add('show');
            } else {
                scrollToTopBtn.classList.remove('show');
            }
        });

        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            this.imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('loading');
                        this.imageObserver.unobserve(img);
                    }
                });
            });
        }
    }

    setupCarouselAutoplay() {
        const carousel = document.getElementById('heroCarousel');
        if (carousel) {
            // Auto-advance carousel every 5 seconds
            setInterval(() => {
                const carouselInstance = bootstrap.Carousel.getInstance(carousel) || new bootstrap.Carousel(carousel);
                carouselInstance.next();
            }, 5000);
        }
    }

    filterByCategory(category) {
        this.currentCategory = category;
        this.currentPage = 1;
        
        // Update active badges
        document.querySelectorAll('.category-badge').forEach(badge => {
            badge.classList.remove('active');
            if (badge.dataset.category === category) {
                badge.classList.add('active');
            }
        });

        // Update sidebar active state
        document.querySelectorAll('.category-filter').forEach(filter => {
            filter.classList.remove('active');
            if (filter.dataset.category === category) {
                filter.classList.add('active');
            }
        });

        this.applyFilters();
    }

    searchArticles(query) {
        this.searchQuery = query.toLowerCase().trim();
        this.currentPage = 1;
        
        const searchResults = document.getElementById('searchResults');
        const searchResultText = document.getElementById('searchResultText');
        
        if (this.searchQuery) {
            searchResults.classList.remove('d-none');
            searchResultText.textContent = `Showing results for "${query}"`;
        } else {
            searchResults.classList.add('d-none');
        }

        this.applyFilters();
    }

    clearSearch() {
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').classList.add('d-none');
        this.searchQuery = '';
        this.applyFilters();
    }

    applyFilters() {
        let filtered = [...this.articles];

        // Apply category filter
        if (this.currentCategory !== 'all') {
            filtered = filtered.filter(article => article.category === this.currentCategory);
        }

        // Apply search filter
        if (this.searchQuery) {
            filtered = filtered.filter(article => 
                article.title.toLowerCase().includes(this.searchQuery) ||
                article.excerpt.toLowerCase().includes(this.searchQuery) ||
                article.content.toLowerCase().includes(this.searchQuery) ||
                article.tags.some(tag => tag.toLowerCase().includes(this.searchQuery))
            );
        }

        this.filteredArticles = filtered;
        this.renderArticles();
    }

    renderArticles() {
        const container = document.getElementById('articlesContainer');
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        
        if (!container) return;

        const startIndex = 0;
        const endIndex = this.currentPage * this.articlesPerPage;
        const articlesToShow = this.filteredArticles.slice(startIndex, endIndex);

        if (this.currentPage === 1) {
            container.innerHTML = '';
        }

        if (articlesToShow.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="fas fa-search fa-3x text-muted mb-3"></i>
                    <h3 class="text-muted">No articles found</h3>
                    <p class="text-muted">Try adjusting your search criteria or browse all articles.</p>
                    <button class="btn btn-primary" onclick="techBlog.clearFilters()">View All Articles</button>
                </div>
            `;
            loadMoreBtn.style.display = 'none';
            return;
        }

        const newArticlesHTML = articlesToShow.slice((this.currentPage - 1) * this.articlesPerPage).map(article => 
            this.createArticleCard(article)
        ).join('');

        if (this.currentPage === 1) {
            container.innerHTML = newArticlesHTML;
        } else {
            container.insertAdjacentHTML('beforeend', newArticlesHTML);
        }

        // Show/hide load more button
        if (endIndex >= this.filteredArticles.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'block';
        }

        // Apply animations to new articles
        this.animateNewArticles();

        // Setup lazy loading for new images
        if (this.imageObserver) {
            document.querySelectorAll('img[data-src]').forEach(img => {
                this.imageObserver.observe(img);
            });
        }
    }

    createArticleCard(article) {
        const categoryColors = {
            ai: 'primary',
            webdev: 'success',
            mobile: 'info',
            cloud: 'warning',
            cybersecurity: 'danger',
            datascience: 'dark',
            softeng: 'purple'
        };

        const categoryColor = categoryColors[article.category] || 'secondary';
        const categoryName = this.getCategoryName(article.category);

        return `
            <div class="col-lg-3 col-md-6 mb-4">
                <div class="card article-card h-100 fade-in">
                    <div class="article-image position-relative">
                        <img src="${article.image}" 
                             alt="${article.title}" 
                             class="card-img-top"
                             loading="lazy">
                        <span class="badge bg-${categoryColor} category-badge position-absolute">
                            ${categoryName}
                        </span>
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title fw-bold">${article.title}</h5>
                        <p class="card-text text-muted flex-grow-1">${article.excerpt}</p>
                        <div class="reading-time mb-2">
                            <i class="fas fa-clock me-1"></i>
                            ${article.readTime} read
                        </div>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">${this.formatDate(article.date)}</small>
                            <button class="btn btn-outline-primary btn-sm" onclick="techBlog.showArticle(${article.id})">
                                Read More <i class="fas fa-arrow-right ms-1"></i>
                            </button>
                        </div>
                        <div class="author-info">
                            <img src="${article.authorAvatar}" 
                                 alt="${article.author}" 
                                 class="author-avatar">
                            <div>
                                <div class="fw-bold">${article.author}</div>
                                <div class="tags small text-muted">
                                    ${article.tags.slice(0, 3).map(tag => `<span class="badge bg-light text-dark me-1">${tag}</span>`).join('')}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getCategoryName(category) {
        const categoryNames = {
            ai: 'AI',
            webdev: 'Web Dev',
            mobile: 'Mobile',
            cloud: 'Cloud',
            cybersecurity: 'Security',
            datascience: 'Data Science',
            softeng: 'Software Eng'
        };
        return categoryNames[category] || category;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    animateNewArticles() {
        const newCards = document.querySelectorAll('.article-card:not(.animated)');
        newCards.forEach((card, index) => {
            card.classList.add('animated');
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    loadMoreArticles() {
        this.currentPage++;
        this.renderArticles();
    }

    showArticle(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;

        const modal = new bootstrap.Modal(document.getElementById('articleModal'));
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');

        modalTitle.textContent = article.title;
        modalBody.innerHTML = `
            <div class="article-header mb-4">
                <img src="${article.image}" alt="${article.title}" class="img-fluid rounded mb-3">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <div class="author-info d-flex align-items-center">
                        <img src="${article.authorAvatar}" alt="${article.author}" class="author-avatar me-2">
                        <div>
                            <div class="fw-bold">${article.author}</div>
                            <small class="text-muted">${this.formatDate(article.date)} • ${article.readTime} read</small>
                        </div>
                    </div>
                    <span class="badge bg-primary">${this.getCategoryName(article.category)}</span>
                </div>
                <div class="tags mb-3">
                    ${article.tags.map(tag => `<span class="badge bg-light text-dark me-1">${tag}</span>`).join('')}
                </div>
            </div>
            <div class="article-content">
                <p class="lead">${article.excerpt}</p>
                <div class="article-text">${this.formatArticleContent(article.content)}</div>
            </div>
            <div class="related-articles mt-4">
                <h5>Related Articles</h5>
                <div class="row">
                    ${this.getRelatedArticles(article).map(related => `
                        <div class="col-md-6 mb-3">
                            <div class="card h-100">
                                <div class="row g-0">
                                    <div class="col-4">
                                        <img src="${related.image}" class="img-fluid rounded-start h-100" style="object-fit: cover;" alt="${related.title}">
                                    </div>
                                    <div class="col-8">
                                        <div class="card-body p-2">
                                            <h6 class="card-title">${related.title.substring(0, 50)}...</h6>
                                            <small class="text-muted">${related.readTime} read</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        modal.show();
    }

    formatArticleContent(content) {
        // Split content into paragraphs and format
        const paragraphs = content.split('. ');
        return paragraphs.map(paragraph => `<p>${paragraph}${paragraph.endsWith('.') ? '' : '.'}</p>`).join('');
    }

    getRelatedArticles(article) {
        return this.articles
            .filter(a => a.id !== article.id && a.category === article.category)
            .slice(0, 2);
    }

    clearFilters() {
        this.currentCategory = 'all';
        this.searchQuery = '';
        this.currentPage = 1;
        
        document.getElementById('searchInput').value = '';
        document.getElementById('searchResults').classList.add('d-none');
        
        document.querySelectorAll('.category-badge').forEach(badge => {
            badge.classList.remove('active');
            if (badge.dataset.category === 'all') {
                badge.classList.add('active');
            }
        });

        this.applyFilters();
    }

    // Utility function for debouncing search input
    debounce(func, delay) {
        let timeoutId;
        return function (...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    }
}

// Initialize the blog when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.techBlog = new TechBlog();
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading animation to images
document.addEventListener('DOMContentLoaded', () => {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.addEventListener('load', () => {
            img.classList.add('loaded');
        });
    });
});
