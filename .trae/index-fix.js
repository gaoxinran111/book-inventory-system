Api.get('/books')
    .then(books => {
        document.getElementById('total-books').textContent = books.length;
        document.getElementById('total-stock').textContent = books.length;
    })
