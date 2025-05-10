const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const app = express();
const PORT = 3000;
const path = require('path');

// Static Files 
app.use(express.static(path.join(__dirname, 'public')));

// middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/layout');  // Default layout





app.get('/', (req, res) => {
    res.render('pages/home', {});
});

app.get('/menu', (req, res) => {
    res.render('pages/menu', {});
})

app.get('/about', (req, res) => {
    res.render('pages/about', {});
})

app.get('/contact', (req, res) => {
    res.render('pages/contact', {});
})

app.get('/chefs', (req, res) => {
    res.render('pages/chefs', {});
})
app.listen(PORT, () => {
    console.log(`Server running on localhost:${PORT}\n`);
})