//Final tasks solved with Promise's; it is valuable doing them with Async/Await + Axios (remember: Express do not async tasks implicitly)
//Code works great; maybe a cleaning is needed
//Add more functionalities, and improve the existing ones

const express = require('express');
const jwt = require('jsonwebtoken');
const authUsers = express.Router();

const pool = require("../db.js");

const bcrypt = require('bcrypt');

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
}

authUsers.get("/all", async (req, res) => {
    try {
      const [rows] = await pool.query("show tables;");
      res.json({tables: rows});
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
});

authUsers.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username or password missing!" });
  }

  try { //Find user in the table
    const [rows] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid username or password!" });
    }

    const user = rows[0];

    //Compare entered pasword with the stored hash
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid username or password!" });
    }

    //Create JWT token
    const accessToken = jwt.sign(
      { username: user.username },
      "access",
      { expiresIn: "1h" }
    );

    //Save in the session
	req.session.authorization = { accessToken, username };

    res.status(200).json({ message: "Login successful!", token: accessToken });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Add a book review
/*regd_users.put("/auth/review/:isbn", (req, res) => {
	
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
