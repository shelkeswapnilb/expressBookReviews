const express = require('express');
const axios = require('axios');
let books = require('./booksdb.js');
let isValid = require('./auth_users.js').isValid;
let users = require('./auth_users.js').users;
const public_users = express.Router();

// Internal data endpoint consumed via Axios for async/Promise book queries
public_users.get('/books-data', (req, res) => {
  return res.status(200).json(books);
});

// Register a new user
public_users.post('/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: 'Unable to register user: username and password are required.' });
  }

  if (!isValid(username)) {
    return res.status(409).json({ message: 'User already exists!' });
  }

  users.push({ username, password });
  return res.status(200).json({
    message: 'Customer successfully registered. Now you can login.',
  });
});

// Task 1 & Task 10: Get the book list available in the shop using Async/Await with Axios
public_users.get('/', async function (req, res) {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const response = await axios.get(`${baseUrl}/books-data`);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res
      .status(500)
      .json({ message: 'Error retrieving books list.', error: error.message });
  }
});

// Task 2 & Task 11: Get book details based on ISBN using Promise callbacks with Axios
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const baseUrl = `${req.protocol}://${req.get('host')}`;

  axios
    .get(`${baseUrl}/books-data`)
    .then((response) => {
      const book = response.data[isbn];
      if (book) {
        return res.status(200).send(JSON.stringify(book, null, 4));
      }
      return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
    })
    .catch((error) => {
      return res.status(500).json({
        message: 'Error retrieving book by ISBN.',
        error: error.message,
      });
    });
});

// Task 3 & Task 12: Get book details based on Author using Async/Await with Axios
public_users.get('/author/:author', async function (req, res) {
  try {
    const requestedAuthor = req.params.author.toLowerCase();
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const response = await axios.get(`${baseUrl}/books-data`);
    const allBooks = response.data;

    const booksByAuthor = Object.keys(allBooks)
      .filter((isbn) => allBooks[isbn].author.toLowerCase() === requestedAuthor)
      .map((isbn) => ({
        isbn,
        author: allBooks[isbn].author,
        title: allBooks[isbn].title,
        reviews: allBooks[isbn].reviews,
      }));

    if (booksByAuthor.length > 0) {
      return res
        .status(200)
        .send(JSON.stringify({ booksbyauthor: booksByAuthor }, null, 4));
    }

    return res
      .status(404)
      .json({ message: `No books found for author '${req.params.author}'.` });
  } catch (error) {
    return res.status(500).json({
      message: 'Error retrieving books by author.',
      error: error.message,
    });
  }
});

// Task 4 & Task 13: Get all books based on Title using Async/Await with Axios
public_users.get('/title/:title', async function (req, res) {
  try {
    const requestedTitle = req.params.title.toLowerCase();
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const response = await axios.get(`${baseUrl}/books-data`);
    const allBooks = response.data;

    const booksByTitle = Object.keys(allBooks)
      .filter((isbn) => allBooks[isbn].title.toLowerCase() === requestedTitle)
      .map((isbn) => ({
        isbn,
        title: allBooks[isbn].title,
        author: allBooks[isbn].author,
        reviews: allBooks[isbn].reviews,
      }));

    if (booksByTitle.length > 0) {
      return res
        .status(200)
        .send(JSON.stringify({ booksbytitle: booksByTitle }, null, 4));
    }

    return res
      .status(404)
      .json({ message: `No books found with title '${req.params.title}'.` });
  } catch (error) {
    return res.status(500).json({
      message: 'Error retrieving books by title.',
      error: error.message,
    });
  }
});

// Task 5: Get book review based on ISBN
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
});

// Standalone Axios Async/Await & Promise client helper functions (Tasks 10-13)
async function getAllBooksAsync(baseUrl = 'http://localhost:5000') {
  const response = await axios.get(`${baseUrl}/`);
  return response.data;
}

function getBookByISBNPromise(isbn, baseUrl = 'http://localhost:5000') {
  return axios
    .get(`${baseUrl}/isbn/${encodeURIComponent(isbn)}`)
    .then((response) => response.data);
}

async function getBooksByAuthorAsync(author, baseUrl = 'http://localhost:5000') {
  const response = await axios.get(
    `${baseUrl}/author/${encodeURIComponent(author)}`
  );
  return response.data;
}

async function getBooksByTitleAsync(title, baseUrl = 'http://localhost:5000') {
  const response = await axios.get(
    `${baseUrl}/title/${encodeURIComponent(title)}`
  );
  return response.data;
}

module.exports.general = public_users;
module.exports.getAllBooksAsync = getAllBooksAsync;
module.exports.getBookByISBNPromise = getBookByISBNPromise;
module.exports.getBooksByAuthorAsync = getBooksByAuthorAsync;
module.exports.getBooksByTitleAsync = getBooksByTitleAsync;