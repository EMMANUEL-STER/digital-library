const booksGrid = document.getElementById('booksGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');

async function loadBooks() {
  const search = searchInput ? searchInput.value : '';
  const category = categoryFilter ? categoryFilter.value : '';

  let query = '';
  if (search) query += `search=${encodeURIComponent(search)}&`;
  if (category) query += `category=${encodeURIComponent(category)}`;

  try {
    const books = await apiRequest(`/books?${query}`);
    renderBooks(books);
  } catch (err) {
    booksGrid.innerHTML = `<p class="error-msg">${err.message}</p>`;
  }
}

function renderBooks(books) {
  if (books.length === 0) {
    booksGrid.innerHTML = '<p>No books found.</p>';
    return;
  }

  booksGrid.innerHTML = books.map(book => `
    <div class="book-card">
      <img src="${book.cover_image ? '/uploads/' + book.cover_image : 'https://via.placeholder.com/220x220?text=No+Cover'}" alt="${book.title}">
      <div class="book-card-body">
        <h3>${book.title}</h3>
        <p>by ${book.author}</p>
        ${book.description ? `<p class="book-description">${book.description}</p>` : ''}
        <div class="meta">
          ${book.category || 'Uncategorized'} • ${book.available_copies}/${book.total_copies} available
        </div>
        <button class="btn" onclick="borrowBook(${book.id})" ${book.available_copies <= 0 ? 'disabled' : ''}>
          ${book.available_copies > 0 ? 'Borrow' : 'Unavailable'}
        </button>
      </div>
    </div>
  `).join('');
}

async function borrowBook(bookId) {
  if (!getToken()) {
    alert('Please login to borrow books');
    window.location.href = 'login.html';
    return;
  }

  try {
    const data = await apiRequest(`/borrow/${bookId}`, 'POST');
    alert(data.message);
    loadBooks();
  } catch (err) {
    alert(err.message);
  }
}

if (searchInput) searchInput.addEventListener('input', debounce(loadBooks, 400));
if (categoryFilter) categoryFilter.addEventListener('change', loadBooks);

function debounce(func, delay) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
}

document.addEventListener('DOMContentLoaded', loadBooks);
