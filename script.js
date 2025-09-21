// Flatdango App Script
const API_URL = 'http://localhost:3000';
const filmsList = document.getElementById('films');
const poster = document.getElementById('poster');
const title = document.getElementById('title');
const description = document.getElementById('description');
const showtime = document.getElementById('showtime');
const runtime = document.getElementById('runtime');
const availableTickets = document.getElementById('available-tickets');
const buyTicketBtn = document.getElementById('buy-ticket');

let currentFilm = null;

// Fetch and display all films in the menu
function fetchFilms() {
  fetch(`${API_URL}/films`)
    .then(res => res.json())
    .then(films => {
      filmsList.innerHTML = '';
      films.forEach(film => {
        const li = document.createElement('li');
        li.textContent = film.title;
        li.className = 'film item';
        if (film.capacity - film.tickets_sold === 0) {
          li.classList.add('sold-out');
        }
        li.addEventListener('click', () => showFilmDetails(film.id));
        // Delete button
        const delBtn = document.createElement('button');
        delBtn.textContent = 'Delete';
        delBtn.className = 'delete-btn';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteFilm(film.id, li);
        });
        li.appendChild(delBtn);
        filmsList.appendChild(li);
      });
    });
}

// Fetch and display details for a film
function showFilmDetails(filmId) {
  fetch(`${API_URL}/films/${filmId}`)
    .then(res => res.json())
    .then(film => {
      currentFilm = film;
      poster.src = film.poster;
      title.textContent = film.title;
      description.textContent = film.description;
      showtime.textContent = film.showtime;
      runtime.textContent = film.runtime;
      const available = film.capacity - film.tickets_sold;
      availableTickets.textContent = available;
      buyTicketBtn.disabled = available === 0;
      buyTicketBtn.textContent = available === 0 ? 'Sold Out' : 'Buy Ticket';
    });
}

// Buy ticket handler
buyTicketBtn.addEventListener('click', () => {
  if (!currentFilm) return;
  const available = currentFilm.capacity - currentFilm.tickets_sold;
  if (available > 0) {
    const newTicketsSold = currentFilm.tickets_sold + 1;
    // PATCH tickets_sold
    fetch(`${API_URL}/films/${currentFilm.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tickets_sold: newTicketsSold })
    })
      .then(res => res.json())
      .then(updatedFilm => {
        currentFilm = updatedFilm;
        showFilmDetails(currentFilm.id);
        fetchFilms();
        // POST ticket
        fetch(`${API_URL}/tickets`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ film_id: currentFilm.id, number_of_tickets: 1 })
        });
      });
  }
});

// Delete film handler
function deleteFilm(filmId, li) {
  fetch(`${API_URL}/films/${filmId}`, { method: 'DELETE' })
    .then(() => {
      li.remove();
      // If the deleted film is currently displayed, clear details
      if (currentFilm && currentFilm.id == filmId) {
        poster.src = '';
        title.textContent = '';
        description.textContent = '';
        showtime.textContent = '';
        runtime.textContent = '';
        availableTickets.textContent = '';
        buyTicketBtn.disabled = true;
        buyTicketBtn.textContent = 'Buy Ticket';
      }
    });
}

// On page load
window.addEventListener('DOMContentLoaded', () => {
  fetchFilms();
  showFilmDetails(1);
});
