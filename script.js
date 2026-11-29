// tino science js. just plain javascript, nothing to install

// phone menu : the hamburger button opens and closes the links
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', function () {
    navLinks.classList.toggle('open');
    if (navLinks.classList.contains('open')) {
      navToggle.setAttribute('aria-expanded', 'true');
    } else {
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

// current page : find wich page we are on and mark that link in the menu
let currentFile = location.pathname.split('/').pop();
if (currentFile == '') {
  currentFile = 'index.html';   // the home page sometimes has no file name
}
const allNavLinks = document.querySelectorAll('.nav-links a');
for (let i = 0; i < allNavLinks.length; i++) {
  if (allNavLinks[i].getAttribute('href') === currentFile) {
    allNavLinks[i].setAttribute('aria-current', 'page');
  }
}

// footer year : so i dont have to change it every year
const yearSpots = document.querySelectorAll('[data-year]');
for (let i = 0; i < yearSpots.length; i++) {
  yearSpots[i].textContent = new Date().getFullYear();
}

// (the atom on the home page is just a drawing now so no code for it)
