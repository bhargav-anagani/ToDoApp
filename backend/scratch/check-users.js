require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const User = require("../models/User");

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB\n");

    const users = await User.find({}, { name: 1, email: 1, googleId: 1, subscriptionPlan: 1, _id: 1 });

    if (users.length === 0) {
      console.log("No users found in the database.");
    } else {
      console.log(`Found ${users.length} user(s):\n`);
      users.forEach((u, i) => {
        console.log(`[${i + 1}] Name: ${u.name}`);
        console.log(`    Email: ${u.email}`);
        console.log(`    Google Account: ${u.googleId ? "Yes" : "No (email/password)"}`);
        console.log(`    Plan: ${u.subscriptionPlan}`);
        console.log(`    ID: ${u._id}`);
        console.log("");
      });
    }
  } catch (err) {
    console.error("Error:", err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

checkUsers();
