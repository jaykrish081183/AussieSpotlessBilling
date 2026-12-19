const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MySQL Connection
var db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Test@123',
  database: 'aussie_spotless_billing'
});

db.connect((err) => {
  if (err) {
    console.error('MySQL connection error:', err);
    return;
  }
  console.log('MySQL connected');
});
module.exports = db.promise();