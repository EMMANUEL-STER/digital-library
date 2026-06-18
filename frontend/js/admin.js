const bookForm = document.getElementById('bookForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formMessage = document.getElementById('formMessage');
const booksTableBody = document.getElementById('booksTableBody');
const bookIdField = document.getElementById('bookId');

// Load all books into the table
async function loadBooksAdmin() {
  try {
    const books = await apiRequest('/books');
    renderBooksTable(books);
  } catch (err) {
    booksTableBody.innerHTML = `<tr><td colspan="6" class="error-msg">${err.message}</td></tr>`;
  }
}

function renderBooksTable(books) {
  if (books.length === 0) {
    booksTableBody.innerHTML = '<tr><td colspan="6">No books yet.</td></tr>';
    return;
  }

  booksTableBody.innerHTML = books.map(book => `
    <tr>
      <td><img src="${book.cover_image ? '/uploads/' + book.cover_image : 'https://via.placeholder.com/50x70?text=No+Cover'}" width="50"></td>
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${book.category || '-'}</td>
      <td>${book.available_copies}/${book.total_copies}</td>
      <td>
        <button class="btn" onclick='editBook(${JSON.stringify(book).replace(/'/g, "&apos;")})'>Edit</button>
        <button class="btn btn-danger" onclick="deleteBook(${book.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

// Handle form submit (add or update)
bookForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formMessage.textContent = '';

  const formData = new FormData();
  formData.append('title', document.getElementById('title').value);
  formData.append('author', document.getElementById('author').value);
  formData.append('category', document.getElementById('category').value);
  formData.append('description', document.getElementById('description').value);
  formData.append('total_copies', document.getElementById('total_copies').value);

  const coverFile = document.getElementById('cover_image').files[0];
  const bookFile = document.getElementById('file').files[0];
  if (coverFile) formData.append('cover_image', coverFile);
  if (bookFile) formData.append('file', bookFile);

  const editingId = bookIdField.value;

  try {
    if (editingId) {
      await apiRequest(`/books/${editingId}`, 'PUT', formData, true);
      formMessage.textContent = 'Book updated successfully';
    } else {
      await apiRequest('/books', 'POST', formData, true);
      formMessage.textContent = 'Book added successfully';
    }
    formMessage.className = 'success-msg';
    resetForm();
    loadBooksAdmin();
  } catch (err) {
    formMessage.textContent = err.message;
    formMessage.className = 'error-msg';
  }
});

// Populate form for editing
function editBook(book) {
  bookIdField.value = book.id;
  document.getElementById('title').value = book.title;
  document.getElementById('author').value = book.author;
  document.getElementById('category').value = book.category || '';
  document.getElementById('description').value = book.description || '';
  document.getElementById('total_copies').value = book.total_copies;

  formTitle.textContent = 'Edit Book';
  submitBtn.textContent = 'Update Book';
  cancelEditBtn.style.display = 'block';

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Cancel edit mode
cancelEditBtn.addEventListener('click', resetForm);

function resetForm() {
  bookForm.reset();
  bookIdField.value = '';
  formTitle.textContent = 'Add New Book';
  submitBtn.textContent = 'Add Book';
  cancelEditBtn.style.display = 'none';
}

// Delete a book
async function deleteBook(id) {
  if (!confirm('Are you sure you want to delete this book?')) return;

  try {
    await apiRequest(`/books/${id}`, 'DELETE');
    loadBooksAdmin();
  } catch (err) {
    alert(err.message);
  }
}

document.addEventListener('DOMContentLoaded', loadBooksAdmin);
