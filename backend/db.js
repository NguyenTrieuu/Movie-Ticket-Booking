const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "movie_ticket"
});

db.connect((err) => {
  if (err) {
    console.log("Loi ket noi MySQL: " + err.message);
  } else {
    console.log("Da ket noi MySQL");
  }
});

module.exports = db;