exports.handle500 = (err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', {
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err : {},
        layout: 'layouts/layout'
    });
}

exports.handle404 = (req, res) => {
    res.status(404).render('error', {
        message: 'Page not found',
        error: {},
        layout: 'layouts/layout'
    });
}