/* ==========================================================================
   INITIAL LOADING SCREEN MANAGER
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
    const loadingScreen = document.getElementById("loading-screen");
    const loaderProgressBar = document.getElementById("loader-progress-bar");
    const loaderPercent = document.getElementById("loader-percent");
    
    let progress = 0;
    const interval = setInterval(() => {
        // Fast increment initially, slowing down towards the end
        if (progress < 70) {
            progress += Math.floor(Math.random() * 15) + 5;
        } else if (progress < 99) {
            progress += Math.floor(Math.random() * 3) + 1;
        }
        
        if (progress > 100) progress = 100;
        
        loaderProgressBar.style.width = `${progress}%`;
        loaderPercent.textContent = `${progress}%`;
        
        if (progress === 100) {
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.classList.add("fade-out");
                // Trigger typing animation and page active elements
                initTypewriter();
            }, 600);
        }
    }, 80);
});

/* ==========================================================================
   DARK / LIGHT THEME TOGGLE & STORAGE
   ========================================================================== */
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const currentTheme = localStorage.getItem("theme") || "dark";

// Apply initial stored theme
if (currentTheme === "light") {
    document.body.classList.add("light-theme");
} else {
    document.body.classList.remove("light-theme");
}

themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
    const theme = document.body.classList.contains("light-theme") ? "light" : "dark";
    localStorage.setItem("theme", theme);
    // Restart particles to match color scheme
    if (window.particleSystem) {
        window.particleSystem.updateColors();
    }
});

/* ==========================================================================
   CUSTOM CURSOR LOGIC
   ========================================================================== */
const customCursor = document.getElementById("custom-cursor");
const customCursorDot = document.getElementById("custom-cursor-dot");

let mouseX = 0;
let mouseY = 0;
let cursorX = 0;
let cursorY = 0;

document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Dot moves immediately with mouse
    customCursorDot.style.left = `${mouseX}px`;
    customCursorDot.style.top = `${mouseY}px`;
});

// Animate outer ring with a slight elastic lag
function animateCursor() {
    const lag = 0.15; // Lower values = more delay/lag
    cursorX += (mouseX - cursorX) * lag;
    cursorY += (mouseY - cursorY) * lag;
    
    customCursor.style.left = `${cursorX}px`;
    customCursor.style.top = `${cursorY}px`;
    
    requestAnimationFrame(animateCursor);
}
animateCursor();

// Magnify cursor on hoverable elements
const hoverables = document.querySelectorAll("a, button, input, textarea, .nav-logo, .stats-card, .project-card, .certificate-card, .timeline-card, .achievement-card");

hoverables.forEach((element) => {
    element.addEventListener("mouseenter", () => {
        customCursor.classList.add("hovered");
    });
    element.addEventListener("mouseleave", () => {
        customCursor.classList.remove("hovered");
    });
});

/* ==========================================================================
   HIGH-PERFORMANCE CANVAS PARTICLE SYSTEM
   ========================================================================== */
class ParticleBackground {
    constructor() {
        this.canvas = document.getElementById("particles-canvas");
        this.ctx = this.canvas.getContext("2d");
        this.particles = [];
        this.mouse = { x: null, y: null, radius: 150 };
        this.particleCount = 0;
        
        this.init();
        this.animate();
        this.setupEvents();
    }
    
    init() {
        this.resize();
        this.updateColors();
        this.createParticles();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        // Dynamic particle count based on screen size
        if (window.innerWidth < 768) {
            this.particleCount = 40;
        } else if (window.innerWidth < 1200) {
            this.particleCount = 80;
        } else {
            this.particleCount = 120;
        }
    }
    
    updateColors() {
        const isLight = document.body.classList.contains("light-theme");
        if (isLight) {
            this.colors = [
                "rgba(108, 99, 255, 0.45)",  // Indigo
                "rgba(82, 71, 230, 0.35)",   // Primary Darker
                "rgba(15, 23, 42, 0.15)",    // Slate 900
            ];
            this.lineColor = "rgba(108, 99, 255, 0.08)";
        } else {
            this.colors = [
                "rgba(108, 99, 255, 0.5)",   // Violet/Indigo
                "rgba(0, 212, 255, 0.5)",    // Cyan
                "rgba(255, 107, 107, 0.4)",  // Coral
            ];
            this.lineColor = "rgba(108, 99, 255, 0.08)";
        }
    }
    
    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            const size = Math.random() * 3 + 1.5;
            const x = Math.random() * (this.canvas.width - size * 2) + size;
            const y = Math.random() * (this.canvas.height - size * 2) + size;
            const directionX = (Math.random() * 0.6) - 0.3;
            const directionY = (Math.random() * 0.6) - 0.3;
            const color = this.colors[Math.floor(Math.random() * this.colors.length)];
            
            this.particles.push({
                x, y, size, directionX, directionY, color, originalSize: size
            });
        }
    }
    
    drawConnectionLines() {
        const maxDist = 120;
        for (let a = 0; a < this.particles.length; a++) {
            for (let b = a; b < this.particles.length; b++) {
                const dx = this.particles[a].x - this.particles[b].x;
                const dy = this.particles[a].y - this.particles[b].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < maxDist) {
                    const opacity = 1 - (distance / maxDist);
                    this.ctx.strokeStyle = this.lineColor.replace(/[\d\.]+\)$/, `${opacity * 0.12})`);
                    this.ctx.lineWidth = 0.8;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[a].x, this.particles[a].y);
                    this.ctx.lineTo(this.particles[b].x, this.particles[b].y);
                    this.ctx.stroke();
                }
            }
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            
            // Move particles
            p.x += p.directionX;
            p.y += p.directionY;
            
            // Bounce off borders
            if (p.x < 0 || p.x > this.canvas.width) p.directionX = -p.directionX;
            if (p.y < 0 || p.y > this.canvas.height) p.directionY = -p.directionY;
            
            // Mouse Interaction (push/attract effect)
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const dx = p.x - this.mouse.x;
                const dy = p.y - this.mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < this.mouse.radius) {
                    const force = (this.mouse.radius - dist) / this.mouse.radius;
                    // Slightly attract particles to mouse
                    p.x -= dx * force * 0.03;
                    p.y -= dy * force * 0.03;
                    p.size = p.originalSize + force * 1.5;
                } else {
                    if (p.size > p.originalSize) p.size -= 0.05;
                }
            }
            
            // Draw particle
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.drawConnectionLines();
        requestAnimationFrame(() => this.animate());
    }
    
    setupEvents() {
        window.addEventListener("resize", () => {
            this.resize();
            this.createParticles();
        });
        
        window.addEventListener("mousemove", (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        
        window.addEventListener("mouseout", () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
    }
}
window.particleSystem = new ParticleBackground();

/* ==========================================================================
   LIGHTWEIGHT TYPEWRITER EFFECT
   ========================================================================== */
function initTypewriter() {
    const words = ["Frontend Developer", "UI/UX Enthusiast", "Computer Science Engineer"];
    const targetElement = document.getElementById("typewriter-text");
    
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;
    
    function type() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            charIndex--;
            typingSpeed = 50; // Deletes faster
        } else {
            charIndex++;
            typingSpeed = 100; // Normal typing speed
        }
        
        targetElement.textContent = currentWord.substring(0, charIndex);
        
        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typingSpeed = 1500; // Delay before deleting starts
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typingSpeed = 500; // Pause before typing next word
        }
        
        setTimeout(type, typingSpeed);
    }
    
    type();
}

/* ==========================================================================
   MOBILE HAMBURGER MENU ACTION
   ========================================================================== */
const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
const navMenuBar = document.getElementById("nav-menu-bar");
const navMenuLinks = document.querySelectorAll(".nav-link");

mobileMenuToggle.addEventListener("click", () => {
    mobileMenuToggle.classList.toggle("active");
    navMenuBar.classList.toggle("active");
});

// Close menu when clicking nav link
navMenuLinks.forEach(link => {
    link.addEventListener("click", () => {
        mobileMenuToggle.classList.remove("active");
        navMenuBar.classList.remove("active");
    });
});

/* ==========================================================================
   SCROLL REVEAL & STATS COUNTER INTERSECTION OBSERVER
   ========================================================================== */
const scrollElements = document.querySelectorAll(".scroll-reveal");

const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.15
};

const scrollObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            
            // If the element has the skills section ID, trigger skill percentage loads
            if (entry.target.id === "skills") {
                entry.target.classList.add("active");
            }
            
            // Check if statistics cards are inside the reveal container and trigger counter
            if (entry.target.classList.contains("about-section")) {
                animateStatsCounters();
            }
            
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

scrollElements.forEach(el => scrollObserver.observe(el));

// Stats Counting Animation
let statsAnimated = false;
function animateStatsCounters() {
    if (statsAnimated) return;
    statsAnimated = true;
    
    const statNumbers = document.querySelectorAll(".stats-number");
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute("data-target"), 10);
        const duration = 2000; // 2 seconds animation duration
        const stepTime = Math.max(Math.floor(duration / target), 15);
        let start = 0;
        
        const timer = setInterval(() => {
            start += Math.ceil(target / (duration / stepTime));
            if (start >= target) {
                stat.textContent = target;
                clearInterval(timer);
            } else {
                stat.textContent = start;
            }
        }, stepTime);
    });
}

// Active Nav highlight on scroll
const sections = document.querySelectorAll("section");

window.addEventListener("scroll", () => {
    let current = "";
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= (sectionTop - 250)) {
            current = section.getAttribute("id");
        }
    });
    
    navMenuLinks.forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("href").slice(1) === current) {
            link.classList.add("active");
        }
    });
});

/* ==========================================================================
   HEADER SCROLL & BACK TO TOP BUTTON
   ========================================================================== */
const mainHeader = document.getElementById("main-header");
const backToTopBtn = document.getElementById("back-to-top-btn");

window.addEventListener("scroll", () => {
    // Header scrolled styles
    if (window.scrollY > 50) {
        mainHeader.classList.add("scrolled");
    } else {
        mainHeader.classList.remove("scrolled");
    }
    
    // Back to top visible styles
    if (window.scrollY > 300) {
        backToTopBtn.classList.add("visible");
    } else {
        backToTopBtn.classList.remove("visible");
    }
});

backToTopBtn.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

/* ==========================================================================
   CONTACT FORM DISPATCH SIMULATION & MODAL CLOSING
   ========================================================================== */
const contactForm = document.getElementById("contact-form");
const formSubmitBtn = document.getElementById("form-submit-btn");
const formStatus = document.getElementById("form-status");
const statusCloseBtn = document.getElementById("status-close-btn");

contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    // Animate submit button state
    const originalBtnText = formSubmitBtn.innerHTML;
    formSubmitBtn.disabled = true;
    formSubmitBtn.innerHTML = `<span>Transmitting...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
    
    // Simulate API Network transmission delay
    setTimeout(() => {
        // Reset submit button state
        formSubmitBtn.disabled = false;
        formSubmitBtn.innerHTML = originalBtnText;
        
        // Show dynamic glassmorphism success modal
        formStatus.classList.remove("hidden");
        
        // Reset input fields
        contactForm.reset();
    }, 1800);
});

statusCloseBtn.addEventListener("click", () => {
    formStatus.classList.add("hidden");
});
