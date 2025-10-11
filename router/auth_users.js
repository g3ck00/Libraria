//Final tasks solved with Promise's; it is valuable doing them with Async/Await + Axios (remember: Express do not async tasks implicitly)
//Code works great; maybe a cleaning is needed
//Add more functionalities, and improve the existing ones

const express = require('express');
const jwt = require('jsonwebtoken');
const authUsers = express.Router();

const pool = require("../db.js");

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

//only registered users can login
/* regd_users.post("/login", (req,res) => {
	
		const username=req.body.username;
		const password=req.body.password;
		
		//Check if username or password is missing
		if (!username || !password){
			return res.status(404).json({message:"Username or password is missing!"});
		}
		
		//Authenticate user
		if (authenticatedUser(username,password)){
			//Generate JWT access token
			let accessToken=jwt.sign({data:password}, 'access',{expiresIn:60*60});
			
			//Store access token and username in session
			req.session.authorization={accessToken, username}
			
			return res.status(200).send("User successfully logged in!");
		} else {
			return res.status(208).json({message:"Invalid! Check username or password..."});
		}
});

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
