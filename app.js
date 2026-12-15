const OMDB_API_KEY = "YOUR_OMDB_API_KEY";

const movieForm = document.getElementById("movie-form");
const movieInput = document.getElementById("movie-input");
const movieStatus = document.getElementById("movie-status");
const movieResults = document.getElementById("movie-results");

function setStatus(message, isError = false) {
  movieStatus.textContent = message;
  movieStatus.classList.toggle("error", isError);
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}).`);
  }
  return response.json();
}

async function searchMovies(query) {
  if (OMDB_API_KEY === "YOUR_OMDB_API_KEY") {
    throw new Error("Add your OMDb API key to OMDB_API_KEY in app.js.");
  }

  const url = `https://www.omdbapi.com/?apikey=${encodeURIComponent(OMDB_API_KEY)}&s=${encodeURIComponent(query)}&type=movie`;
  const data = await fetchJson(url);

  if (data.Response === "False") {
    throw new Error(data.Error || `No movies found for "${query}".`);
  }

  return data.Search.map(({ Title, Year, Poster }) => ({
    title: Title,
    year: Year,
    poster: Poster !== "N/A" ? Poster : "",
  }));
}

function renderMovies(movies) {
  movieResults.replaceChildren();

  for (const movie of movies) {
    const card = document.createElement("article");
    card.className = "movie-card";

    if (movie.poster) {
      const img = document.createElement("img");
      img.src = movie.poster;
      img.alt = `${movie.title} poster`;
      img.loading = "lazy";
      card.append(img);
    }

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h2");
    title.textContent = movie.title;

    const year = document.createElement("p");
    year.textContent = movie.year;

    info.append(title, year);
    card.append(info);
    movieResults.append(card);
  }
}

movieForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = movieInput.value.trim();

  if (!query) {
    movieResults.replaceChildren();
    setStatus("Please enter a movie title.", true);
    return;
  }

  const button = movieForm.querySelector("button");
  button.disabled = true;
  movieResults.replaceChildren();
  setStatus("Searching movies...");

  try {
    const movies = await searchMovies(query);
    renderMovies(movies);
    setStatus(`Showing ${movies.length} result(s).`);
  } catch (error) {
    setStatus(error.message || "Could not load movie results.", true);
  } finally {
    button.disabled = false;
  }
});
