// =======================================
// ENGINEERING TUTOR WEBSITE
// script.js
// =======================================


// ===============================
// AUTO CAROUSEL
// ===============================

document.addEventListener("DOMContentLoaded", function () {

    const carousel = document.querySelector("#heroSlider");

    if (carousel) {

        new bootstrap.Carousel(carousel, {

            interval: 3500,
            ride: "carousel",
            pause: false,
            touch: true,
            wrap: true

        });

    }

});


// ===============================
// NAVBAR SCROLL EFFECT
// ===============================

const navbar = document.querySelector(".custom-navbar");

window.addEventListener("scroll", () => {

    if (window.scrollY > 50) {

        navbar.style.background = "#08131f";
        navbar.style.padding = "10px 0";
        navbar.style.boxShadow = "0 8px 20px rgba(0,0,0,.25)";

    } else {

        navbar.style.background = "#0d1b2a";
        navbar.style.padding = "15px 0";
        navbar.style.boxShadow = "0 5px 20px rgba(0,0,0,.2)";

    }

});


// ===============================
// ACTIVE NAV LINK
// ===============================

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {

    link.addEventListener("click", function () {

        navLinks.forEach(item => {

            item.classList.remove("active");

        });

        this.classList.add("active");

    });

});


// ===============================
// COUNTER ANIMATION
// ===============================

const counters = document.querySelectorAll(".row.text-center h2");

const speed = 50;

const runCounter = (counter) => {

    const target = counter.innerText;

    const number = parseInt(target.replace(/\D/g, ""));

    const suffix = target.replace(/[0-9]/g, "");

    let count = 0;

    const increment = Math.ceil(number / 100);

    const update = () => {

        count += increment;

        if (count < number) {

            counter.innerText = count + suffix;

            requestAnimationFrame(update);

        } else {

            counter.innerText = number + suffix;

        }

    };

    update();

};

const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            runCounter(entry.target);

            observer.unobserve(entry.target);

        }

    });

}, {

    threshold: 0.5

});

counters.forEach(counter => {

    observer.observe(counter);

});


// ===============================
// SEARCH BUTTON
// ===============================

const searchBtn = document.querySelector(".search-box button");

if (searchBtn) {

    searchBtn.addEventListener("click", () => {

        const input = document.querySelector(".search-box input");

        const keyword = input.value.trim();

        if (keyword === "") {

            alert("Please enter a course name.");

            input.focus();

            return;

        }

        alert("Searching for: " + keyword);

    });

}


// ===============================
// SMOOTH SCROLL
// ===============================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", function (e) {

        const href = this.getAttribute("href");

        if (href === "#") {

            return;

        }

        const target = document.querySelector(href);

        if (target) {

            e.preventDefault();

            target.scrollIntoView({

                behavior: "smooth"

            });

        }

    });

});


// ===============================
// FADE-IN ANIMATION
// ===============================

const animatedElements = document.querySelectorAll(

    ".category-card, .course-card, .testimonial-card, .cta-section, footer"

);

const animationObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.style.opacity = "1";

            entry.target.style.transform = "translateY(0)";

        }

    });

}, {

    threshold: 0.2

});

animatedElements.forEach(item => {

    item.style.opacity = "0";

    item.style.transform = "translateY(40px)";

    item.style.transition = ".8s";

    animationObserver.observe(item);

});


// ===============================
// COURSE CARD HOVER EFFECT
// ===============================

const courseCards = document.querySelectorAll(".course-card");

courseCards.forEach(card => {

    card.addEventListener("mouseenter", () => {

        card.style.transform = "translateY(-10px) scale(1.02)";

    });

    card.addEventListener("mouseleave", () => {

        card.style.transform = "translateY(0) scale(1)";

    });

});


// ===============================
// SCROLL TO TOP BUTTON
// ===============================

// Create Button

const topBtn = document.createElement("button");

topBtn.innerHTML = "↑";

topBtn.id = "topBtn";

document.body.appendChild(topBtn);

// Style

topBtn.style.position = "fixed";
topBtn.style.bottom = "30px";
topBtn.style.right = "30px";
topBtn.style.width = "50px";
topBtn.style.height = "50px";
topBtn.style.border = "none";
topBtn.style.borderRadius = "50%";
topBtn.style.background = "#0d6efd";
topBtn.style.color = "#fff";
topBtn.style.fontSize = "24px";
topBtn.style.cursor = "pointer";
topBtn.style.display = "none";
topBtn.style.zIndex = "9999";
topBtn.style.transition = ".3s";

// Show Button

window.addEventListener("scroll", () => {

    if (window.scrollY > 300) {

        topBtn.style.display = "block";

    } else {

        topBtn.style.display = "none";

    }

});

// Click Event

topBtn.addEventListener("click", () => {

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

});


// ===============================
// PAGE LOADER (Optional)
// ===============================

window.addEventListener("load", () => {

    console.log("Engineering Tutor Website Loaded Successfully!");

});
