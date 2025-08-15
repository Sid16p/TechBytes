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
        this.handleUrlNavigation();
        this.setupContactForm();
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
        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const offsetTop = targetElement.offsetTop - 80; // Account for sticky navbar
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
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

        modalTitle.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <span>${article.title}</span>
                <button class="btn btn-outline-light btn-sm" onclick="techBlog.shareArticle(${article.id})">
                    <i class="fas fa-share-alt me-1"></i> Share
                </button>
            </div>
        `;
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
            <div class="social-share mt-4 mb-4">
                <h6>Share this article:</h6>
                <div class="d-flex flex-wrap gap-2">
                    <button class="btn btn-primary btn-sm" onclick="techBlog.shareToTwitter(${article.id})" title="Share on Twitter">
                        <i class="fab fa-twitter me-1"></i> Twitter
                    </button>
                    <button class="btn btn-primary btn-sm" onclick="techBlog.shareToLinkedIn(${article.id})" title="Share on LinkedIn">
                        <i class="fab fa-linkedin me-1"></i> LinkedIn
                    </button>
                    <button class="btn btn-success btn-sm" onclick="techBlog.shareToWhatsApp(${article.id})" title="Share on WhatsApp">
                        <i class="fab fa-whatsapp me-1"></i> WhatsApp
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="techBlog.copyToClipboard(${article.id})" title="Copy article link">
                        <i class="fas fa-copy me-1"></i> Copy Link
                    </button>
                </div>
            </div>
            <div class="related-articles mt-4">
                <h5>Related Articles</h5>
                <div class="row">
                    ${this.getRelatedArticles(article).map(related => `
                        <div class="col-md-6 mb-3">
                            <div class="card h-100 related-article-card" style="cursor: pointer;" onclick="techBlog.showArticle(${related.id})">
                                <div class="row g-0">
                                    <div class="col-4">
                                        <img src="${related.image}" class="img-fluid rounded-start h-100" style="object-fit: cover;" alt="${related.title}">
                                    </div>
                                    <div class="col-8">
                                        <div class="card-body p-2">
                                            <h6 class="card-title">${related.title.substring(0, 50)}...</h6>
                                            <small class="text-muted">${related.readTime} read</small>
                                        <div class="mt-1">
                                                <small class="text-primary">Click to read →</small>
                                            </div>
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

    shareArticle(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;
        // Show share options (this could be expanded to a dedicated share modal)
        this.showShareOptions(article);
    }
    shareToTwitter(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;
        const text = `Check out this article: ${article.title}`;
        const url = `${window.location.origin}${window.location.pathname}#article-${articleId}`;
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        
        window.open(twitterUrl, '_blank', 'width=550,height=400');
        this.showShareNotification('Shared to Twitter!');
    }
    shareToLinkedIn(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;
        const url = `${window.location.origin}${window.location.pathname}#article-${articleId}`;
        const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        
        window.open(linkedInUrl, '_blank', 'width=550,height=400');
        this.showShareNotification('Shared to LinkedIn!');
    }
    shareToWhatsApp(articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;
        const text = `Check out this interesting article: ${article.title}`;
        const url = `${window.location.origin}${window.location.pathname}#article-${articleId}`;
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
        
        window.open(whatsappUrl, '_blank');
        this.showShareNotification('Shared to WhatsApp!');
    }
    async copyToClipboard(articleId, buttonElement = null) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;
        const url = `${window.location.origin}${window.location.pathname}#article-${articleId}`;
        
        // Find button element if not provided
        if (!buttonElement) {
            buttonElement = document.querySelector(`button[onclick*="copyToClipboard(${articleId})"]`);
        }
        
        try {
            await navigator.clipboard.writeText(url);
            
            this.showCopySuccess(buttonElement);
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = url;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            this.showCopySuccess(buttonElement);
        }
    }
    showCopySuccess(button) {
        if (!button) return;
        
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check me-1"></i> Copied!';
        button.classList.add('btn-success');
        button.classList.remove('btn-secondary');
        
        setTimeout(() => {
            button.innerHTML = originalText;
            button.classList.remove('btn-success');
            button.classList.add('btn-secondary');
        }, 2000);
        
        this.showShareNotification('Article link copied to clipboard!');
    }
    showShareNotification(message) {
        const toast = document.getElementById('shareToast');
        const toastBody = toast.querySelector('.toast-body');
        toastBody.textContent = message;
        
        const toastInstance = new bootstrap.Toast(toast);
        toastInstance.show();
    }

    setupContactForm() {
        const contactForm = document.getElementById('contactForm');
        if (!contactForm) return;
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleContactFormSubmission();
        });
    }
    handleContactFormSubmission() {
        const form = document.getElementById('contactForm');
        const submitBtn = form.querySelector('button[type="submit"]');
        const formData = new FormData(form);
        
        // Get form values
        const name = document.getElementById('contactName').value;
        const email = document.getElementById('contactEmail').value;
        const subject = document.getElementById('contactSubject').value;
        const message = document.getElementById('contactMessage').value;
        // Show loading state
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Sending...';
        submitBtn.disabled = true;
        // Simulate form submission (in a real app, this would be an API call)
        setTimeout(() => {
            // Reset form
            form.reset();
            
            // Reset button
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
            // Show success notification
            this.showContactSuccessNotification(name);
        }, 2000);
    }
    showContactSuccessNotification(name) {
        // Create and show success toast
        const toastContainer = document.querySelector('.toast-container');
        const successToast = document.createElement('div');
        successToast.className = 'toast';
        successToast.setAttribute('role', 'alert');
        successToast.innerHTML = `
            <div class="toast-header">
                <i class="fas fa-check-circle text-success me-2"></i>
                <strong class="me-auto">Message Sent</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                Thank you ${name}! We've received your message and will get back to you within 24 hours.
            </div>
        `;
        
        toastContainer.appendChild(successToast);
        const toastInstance = new bootstrap.Toast(successToast);
        toastInstance.show();
        // Remove toast element after it's hidden
        successToast.addEventListener('hidden.bs.toast', () => {
            successToast.remove();
        });
    }

    handleUrlNavigation() {
        // Check if URL contains article hash
        const hash = window.location.hash;
        if (hash.startsWith('#article-')) {
            const articleId = parseInt(hash.replace('#article-', ''));
            if (articleId) {
                // Delay to ensure page is fully loaded
                setTimeout(() => {
                    this.showArticle(articleId);
                }, 500);
            }
        }
        // Listen for hash changes
        window.addEventListener('hashchange', () => {
            const newHash = window.location.hash;
            if (newHash.startsWith('#article-')) {
                const articleId = parseInt(newHash.replace('#article-', ''));
                if (articleId) {
                    this.showArticle(articleId);
                }
            }
        });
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
