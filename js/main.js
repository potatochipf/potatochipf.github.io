// Mobile Menu Toggle
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const nav = document.querySelector('nav');

if (menuToggle) {
    menuToggle.addEventListener('click', function () {
        this.classList.toggle('active');
        navLinks.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu when clicking on a link
    const navItems = document.querySelectorAll('.nav-links a');
    navItems.forEach(item => {
        item.addEventListener('click', function () {
            menuToggle.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (event) {
        const isClickInsideMenu = navLinks.contains(event.target);
        const isClickOnToggle = menuToggle.contains(event.target);

        if (!isClickInsideMenu && !isClickOnToggle && navLinks.classList.contains('active')) {
            menuToggle.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// Navbar scroll effect
let lastScroll = 0;

window.addEventListener('scroll', function () {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
});

// Smooth scroll for anchor links
document.addEventListener('DOMContentLoaded', function () {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');

            if (href !== '#' && href.length > 1) {
                e.preventDefault();
                const target = document.querySelector(href);

                if (target) {
                    const offsetTop = target.offsetTop - 80;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
});

// Set active nav link (make it bold)
function setActiveNavLink() {
    const currentPath = window.location.pathname;
    const currentPage = currentPath.split('/').pop() || 'index.html';
    const navItems = document.querySelectorAll('.nav-links a');

    navItems.forEach(link => {
        const linkPath = link.getAttribute('href');
        const linkPage = linkPath.split('/').pop() || 'index.html';

        // Remove active class from all links
        link.classList.remove('active');

        // Add active class to current page
        if (linkPage === currentPage ||
            (currentPage === '' && linkPage === 'index.html') ||
            (currentPage === 'index.html' && linkPage === 'index.html') ||
            (linkPath.startsWith('#') && currentPage === 'index.html')) {
            link.classList.add('active');
        }
    });
}

setActiveNavLink();

// Parallax scrolling
function parallaxScroll() {
    const parallaxElements = document.querySelectorAll('.parallax');

    parallaxElements.forEach(element => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * 0.3;
        element.style.transform = `translateY(${rate}px)`;
    });
}

window.addEventListener('scroll', parallaxScroll);

// Project parallax
function projectParallax() {
    const projectCards = document.querySelectorAll('.project-card');

    projectCards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const scrollPercent = (window.innerHeight - rect.top) / window.innerHeight;

        if (scrollPercent > 0 && scrollPercent < 1) {
            const img = card.querySelector('.main-project-img');
            if (img) {
                const movement = (scrollPercent - 0.5) * 20;
                img.style.transform = `scale(1.05) translateY(${movement}px)`;
            }
        }
    });
}

window.addEventListener('scroll', projectParallax);

// Fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', function () {
    const projectCards = document.querySelectorAll('.project-card');

    projectCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        observer.observe(card);
    });
});

// Image Slider
class ImageSlider {
    constructor(container) {
        this.container = container;
        this.track = container.querySelector('.slider-track');
        this.slides = container.querySelectorAll('.slide');
        this.prevBtn = container.querySelector('.prev-btn');
        this.nextBtn = container.querySelector('.next-btn');
        this.dotsContainer = container.querySelector('.slider-dots');

        this.currentIndex = 0;
        this.slidesToShow = this.getSlidesToShow();
        this.totalSlides = this.slides.length;

        this.init();
    }

    getSlidesToShow() {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
    }

    init() {
        this.createDots();
        this.addEventListeners();
        this.updateSlider();
    }

    createDots() {
        if (!this.dotsContainer) return;

        const numDots = Math.ceil(this.totalSlides / this.slidesToShow);
        this.dotsContainer.innerHTML = '';

        for (let i = 0; i < numDots; i++) {
            const dot = document.createElement('span');
            dot.classList.add('dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => this.goToSlide(i));
            this.dotsContainer.appendChild(dot);
        }
    }

    addEventListeners() {
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prevSlide());
        }

        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.nextSlide());
        }

        let touchStartX = 0;
        let touchEndX = 0;

        this.track.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        this.track.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe(touchStartX, touchEndX);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prevSlide();
            if (e.key === 'ArrowRight') this.nextSlide();
        });

        window.addEventListener('resize', () => {
            this.slidesToShow = this.getSlidesToShow();
            this.createDots();
            this.updateSlider();
        });
    }

    handleSwipe(startX, endX) {
        const swipeThreshold = 50;
        const diff = startX - endX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                this.nextSlide();
            } else {
                this.prevSlide();
            }
        }
    }

    updateSlider() {
        const slideWidth = this.slides[0].offsetWidth;
        const gap = 32;
        const offset = -(this.currentIndex * (slideWidth + gap));

        this.track.style.transform = `translateX(${offset}px)`;
        this.updateDots();
    }

    updateDots() {
        const dots = this.dotsContainer?.querySelectorAll('.dot');
        if (!dots) return;

        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentIndex);
        });
    }

    nextSlide() {
        const maxIndex = Math.ceil(this.totalSlides / this.slidesToShow) - 1;
        this.currentIndex = (this.currentIndex + 1) > maxIndex ? 0 : this.currentIndex + 1;
        this.updateSlider();
    }

    prevSlide() {
        const maxIndex = Math.ceil(this.totalSlides / this.slidesToShow) - 1;
        this.currentIndex = (this.currentIndex - 1) < 0 ? maxIndex : this.currentIndex - 1;
        this.updateSlider();
    }

    goToSlide(index) {
        this.currentIndex = index;
        this.updateSlider();
    }
}

document.addEventListener('DOMContentLoaded', function () {
    const sliderContainer = document.querySelector('.slider-container');
    if (sliderContainer) {
        new ImageSlider(sliderContainer);
    }
});
const achievementData = {
    debat: {
        tag: "Winner",
        title: "National UI/UX Champion",
        desc: "Berhasil meraih posisi pertama dalam kompetisi desain antarmuka tingkat nasional. Fokus utama proyek ini adalah menciptakan solusi perbankan digital yang inklusif untuk semua kalangan.",
        img: "assets/image/achievement/debat.jpg"
    },
    malaysia: {
        tag: "Leadership",
        title: "Brand Communication Staff",
        desc: "Bertanggung jawab atas identitas visual dan strategi komunikasi HIMASI. Mengelola konten kreatif yang meningkatkan engagement media sosial organisasi secara signifikan.",
        img: "assets/image/achievement/malaysia.jpg"
    },
    mudeng: {
        tag: "Finalist",
        title: "Rubionix Literacy Game",
        desc: "Mengembangkan platform game edukasi untuk meningkatkan minat baca anak-anak. Proyek ini terpilih sebagai finalis dalam ajang Startup Weekend Education Indonesia.",
        img: "assets/image/achievement/mudeng.jpg"
    },
    google: {
        tag: "Certification",
        title: "Google UX Design",
        desc: "Sertifikasi profesional yang mencakup seluruh proses desain pengalaman pengguna (UX), mulai dari riset pengguna, pembuatan wireframe, hingga pengujian prototipe.",
        img: "assets/image/achievement/bersekolah.jpg"
    }
};

function openModal(id) {
    const modal = document.getElementById("achievementModal");
    const data = achievementData[id];

    if (data) {
        document.getElementById("modalImg").src = data.img;
        document.getElementById("modalTag").innerText = data.tag;
        document.getElementById("modalTitle").innerText = data.title;
        document.getElementById("modalDesc").innerText = data.desc;

        modal.style.display = "block";
        document.body.style.overflow = "hidden"; // Matikan scroll background
    }
}

function closeModal() {
    const modal = document.getElementById("achievementModal");
    modal.style.display = "none";
    document.body.style.overflow = "auto"; // Aktifkan scroll kembali
}

// Tutup jika klik di luar modal-content
window.onclick = function (event) {
    const modal = document.getElementById("achievementModal");
    if (event.target == modal) {
        closeModal();
    }
}