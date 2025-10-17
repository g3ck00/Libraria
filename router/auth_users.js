const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const authUsers = express.Router();

function authMiddleware(req, res, next) {
  if (req.session.authorization) {
    const token = req.session.authorization.accessToken;
    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || "access", (err, user) => {
      if (err) return res.status(403).json({ message: "User not authenticated!" });
      req.user = user;
      next();
    });
  } else {
    return res.status(403).json({ message: "User not logged in!" });
  }
}

const isValid = (username) => !!username && username.length >= 3;

authUsers.get("/test", authMiddleware, async (req, res) => {
  try {
    const pool = req.app.locals.pool;
    const [rows] = await pool.query("SHOW TABLES;");
    res.json({ tables: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

authUsers.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username or password missing!" });
  }

  try {
    const pool = req.app.locals.pool;
    const [rows] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
    if (rows.length === 0) return res.status(401).json({ message: "Invalid username or password!" });

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.userPassword);
    if (!validPassword) return res.status(401).json({ message: "Invalid username or password!" });

    const accessToken = jwt.sign(
      { username: user.username },
      process.env.ACCESS_TOKEN_SECRET || "access",
      { expiresIn: "1h" }
    );

    req.session.authorization = { accessToken, username };

    res.status(200).json({ message: "Login successful!"});
  } catch (err) {
    console.error("Login error:", err); //
    res.status(500).json({ message: err.message });
  }
});

/*
// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
	
	const storedIsbn=req.params.isbn;
	
	let foundBook=books[storedIsbn]; //Retrieve book object associated with ISBN
	
	
	
	if (foundBook){ //Check if book exists
		let review=req.body.review;
	
		if (review){ //If review is null (empty), it will be sent an error message
			books[storedIsbn].reviews[req.session.authorization.username]=review; //This works well, but I don't know EXACTLY how it works... //username is truly stored in req.session.authorization.username
			//general explanation: object[key].subObject[dynamicKey]=req.body.[something];
			res.send("Review added!");
		} else {
			res.send("Invalid review! (Did you forgot writing it...?");
		}
	} else {
		res.send("Unable to find book! Check the ISBN...");
	}
});

regd_users.delete("/auth/review/delete/:isbn",(req,res)=>{
	
	//Procedure that looks like the PUT function above
	
	const storedIsbn=req.params.isbn;
	
	let foundBook=books[storedIsbn];
	
	if (foundBook){
		
		if (books[storedIsbn].reviews[req.session.authorization.username]){ //Check if current user has a review posted; if there is nothing to delete, will do nothing but popping up an information message
			delete books[storedIsbn].reviews[req.session.authorization.username];
	
			res.send("Review deleted!");
		} else {
			res.send("You have no review posted for this book...");
		}
	} else {
		res.send("Unable to find book! Check the ISBN...");
	}
});
*/

module.exports.authenticated = authUsers;
module.exports.isValid = isValid;
