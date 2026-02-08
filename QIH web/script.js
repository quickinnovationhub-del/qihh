// --- 1. 3D Background (Vanta.js removed) ---
document.addEventListener('DOMContentLoaded', () => {

    // --- 2. Tilt.js Removed for performance ---

    // --- 3. GSAP Animations ---
    gsap.registerPlugin(ScrollTrigger);

    // Hero Animations
    gsap.from(".hero-text > *", {
        y: 30,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out"
    });

    // Removed float-card entrance animation to ensure visibility

    // Section Headers
    gsap.utils.toArray(".section-header").forEach(header => {
        gsap.from(header, {
            scrollTrigger: {
                trigger: header,
                start: "top 80%",
            },
            y: 30, // Headers don't have tilt, so translation is safe
            opacity: 0,
            duration: 0.8,
            ease: "power2.out"
        });
    });

    // Service Cards - Staggered Reveal
    gsap.from(".service-card", {
        scrollTrigger: {
            trigger: ".services-grid",
            start: "top 85%",
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out"
    });

    // Tech Stack - Staggered Reveal
    gsap.from(".tech-item", {
        scrollTrigger: {
            trigger: ".tech-stack-grid",
            start: "top 85%",
        },
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: "power2.out"
    });

    // --- 4. Mobile Menu Logic ---
    const mobileToggle = document.getElementById('mobileToggle');
    const navLinks = document.getElementById('navLinks');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            // Using class toggle for cleaner CSS transitions if supported, 
            // but keeping inline style logic as fallback/specific implementation
            const isFlex = navLinks.style.display === 'flex';
            navLinks.style.display = isFlex ? 'none' : 'flex';

            if (!isFlex) {
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '70px';
                navLinks.style.left = '0';
                navLinks.style.width = '100%';
                navLinks.style.background = 'rgba(5, 5, 5, 0.95)'; // Matches new premium theme
                navLinks.style.backdropFilter = 'blur(15px)';
                navLinks.style.borderBottom = '1px solid rgba(255, 255, 255, 0.05)';
            }
        });
    }

    // --- 6. Final Polish: Preloader, Cursor, Scroll Progress ---

    // Preloader
    const preloader = document.querySelector('.preloader');
    if (preloader) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                preloader.classList.add('hidden');
            }, 1000); // Slight delay for smooth exit
        });
    }

    // Scroll Progress
    const scrollProgress = document.querySelector('.scroll-progress');
    if (scrollProgress) {
        window.addEventListener('scroll', () => {
            const totalHeight = document.body.scrollHeight - window.innerHeight;
            const progress = (window.scrollY / totalHeight) * 100;
            scrollProgress.style.width = `${progress}%`;
        });
    }

    // Simple High-Performance Cursor
    const cursor = document.querySelector('.simple-cursor');

    if (window.matchMedia("(min-width: 1024px)").matches && cursor) {
        // Use direct transform for zero lag
        window.addEventListener('mousemove', (e) => {
            const x = e.clientX;
            const y = e.clientY;
            // translate3d forces GPU acceleration
            cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        });

        // --- 3. Global Spotlight (Optimized) ---
        // Updates global CSS variables for the body-level spotlight gradient
        let mouseX = 0, mouseY = 0;
        let isSpotlightUpdateScheduled = false;

        // Use documentElement (html) to store vars so they are accessible everywhere
        const root = document.documentElement;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!isSpotlightUpdateScheduled) {
                requestAnimationFrame(updateSpotlight);
                isSpotlightUpdateScheduled = true;
            }
        });

        function updateSpotlight() {
            root.style.setProperty('--mouse-x', `${mouseX}px`);
            root.style.setProperty('--mouse-y', `${mouseY}px`);
            isSpotlightUpdateScheduled = false;
        }
        // --- 4. Animated Stat Counters ---
        // Animate numbers when scrolled into view
        gsap.utils.toArray('.stat-box h3').forEach(stat => {
            const endValue = parseInt(stat.innerText.replace(/\D/g, '')); // Extract number
            const suffix = stat.innerText.replace(/[0-9]/g, ''); // Extract '+' or 'k'

            gsap.from(stat, {
                textContent: 0,
                duration: 2,
                ease: "power1.out",
                snap: { textContent: 1 },
                stagger: 1,
                scrollTrigger: {
                    trigger: stat,
                    start: "top 85%",
                },
                onUpdate: function () {
                    // Keep the suffix during animation if possible, or just append at end 
                    // for simplicity in this minimal implementation:
                    this.targets()[0].innerHTML = Math.ceil(this.targets()[0].textContent) + suffix;
                }
            });
        });

        // Hover effects for cursor
        const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, .service-card');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
        });
    }


    // --- 5. n8n Automation Logic (Preserved) ---
    const contactForm = document.getElementById('contactForm');
    const n8nWebhookUrl = 'https://n8n-production-f4bf.up.railway.app/webhook/lead';

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = 'Sending... <i class="fa-solid fa-spinner fa-spin"></i>';
            submitBtn.disabled = true;

            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById("phone").value,
                service: document.getElementById('service').value,
                message: document.getElementById('message').value,
                timestamp: new Date().toISOString()
            };

            try {
                const response = await fetch(n8nWebhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    alert('Success! Your message has been sent through our automated hub.');
                    contactForm.reset();
                } else {
                    throw new Error('Server responded with an error');
                }
            } catch (error) {
                console.error('Submission error:', error);
                alert('Automation error. Please try again or contact us via email.');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});
