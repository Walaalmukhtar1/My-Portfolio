const reveals = document.querySelectorAll(".reveal");

window.addEventListener("scroll", () => {
  reveals.forEach(el => {
    const top = el.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if(top < windowHeight - 100){
      el.classList.add("active");
    }
  });
});

const topBtn = document.getElementById("topBtn");

window.onscroll = () => {
  if(window.scrollY > 300){
    topBtn.style.display="block";
  }else{
    topBtn.style.display="none";
  }
};

topBtn.onclick = () => {
  window.scrollTo({top:0,behavior:"smooth"});
};

const glow = document.querySelector(".cursor-glow");

document.addEventListener("mousemove",(e)=>{
  glow.style.left = e.clientX + "px";
  glow.style.top = e.clientY + "px";
});

window.onload = function() {

    emailjs.init({
        publicKey: "1d2hq7b4YReTVqJQx",
    });

    const form = document.getElementById('contact-form');
    const button = document.getElementById('submit');

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        button.textContent = "Sending...";

        emailjs.sendForm('service_fb79ps3', 'template_78j059g', this)
        .then(() => {
            button.textContent = "Sent";
            form.reset(); 
            setTimeout(() => button.textContent = "Send Message", 3000);
        }, (error) => {
            button.textContent = "Try Again";
            console.error(error);
        });
    });
}

const lines = [
"> Booting Wala Portfolio...",
"> Loading projects...", 
"> Initializing creativity...",
"> Ready."
];

let lineIndex = 0;
let charIndex = 0;

const typingElement = document.getElementById("typing");

function typeLine(){
    if(lineIndex < lines.length){
        if(charIndex < lines[lineIndex].length){
            typingElement.innerHTML += lines[lineIndex].charAt(charIndex);
            charIndex++;
            
            setTimeout(typeLine, 25);
            
        }else{
            typingElement.innerHTML += "<br>";
            lineIndex++;
            charIndex = 0;
            
            setTimeout(typeLine, 250); 
            
        }
    }else{
        setTimeout(()=>{
            const loader = document.getElementById("loader");
            loader.style.opacity = "0";
            
            setTimeout(()=>{
                loader.style.display="none";
            }, 400);
            
        }, 500);
    }
}

window.onload = typeLine;


const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');

function updateIcon() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    
    if (isDark) {
        themeIcon.className = 'ri-sun-fill'; 
    } else {
        themeIcon.className = 'ri-moon-clear-fill';
    }
}

const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    document.body.setAttribute('data-theme', savedTheme);
    updateIcon(); 
}

themeToggle.addEventListener('click', () => {
    let theme = document.body.getAttribute('data-theme');
    
    if (theme === 'dark') {
        document.body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
    } else {
        document.body.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
    }
    
    updateIcon();
    
});

window.addEventListener("scroll", function(){

  const navbar = document.querySelector(".navbar");

  if(window.scrollY > 50){
    navbar.classList.add("scrolled");
  }else{
    navbar.classList.remove("scrolled");
  }

});