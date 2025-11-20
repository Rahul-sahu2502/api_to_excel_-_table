// Load environment variables
require('dotenv').config();

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');

var apiRouter = require('./routes/api');

var app = express();

// Enable CORS
app.use(cors());

// Middleware
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api', apiRouter);

// Serve index.html from views folder for root path
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// catch 404 and return JSON error
app.use(function (req, res, next) {
  res.status(404).json({
    status: false,
    error: 'Not Found',
    path: req.path
  });
});

// error handler - return JSON instead of rendering view
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  const error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500).json({
    status: false,
    error: err.message || 'Internal Server Error',
    details: req.app.get('env') === 'development' ? {
      stack: err.stack,
      statusCode: err.status || 500
    } : undefined
  });
});

module.exports = app;
