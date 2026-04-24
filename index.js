const mongoose = require("mongoose");

// Step 2.1: Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/aggregationDemo")
  .then(() => console.log("Database Connected"))
  .catch(err => console.error("Connection error:", err));

// Step 2.2: Create Schema
const salesSchema = new mongoose.Schema({
  productName: String,
  category: String,
  price: Number,
  quantity: Number
});

const Sale = mongoose.model("Sale", salesSchema);

async function runDemo() {
  try {
    // Insert sample data (only once, comment out after first run)
    await Sale.insertMany([
      { productName: "Laptop", category: "Electronics", price: 50000, quantity: 2 },
      { productName: "Phone", category: "Electronics", price: 30000, quantity: 3 },
      { productName: "Shoes", category: "Fashion", price: 2000, quantity: 5 },
      { productName: "Shirt", category: "Fashion", price: 1000, quantity: 10 },
      { productName: "Book", category: "Education", price: 500, quantity: 20 },
      { productName: "Tablet", category: "Electronics", price: 15000, quantity: 4 },
      { productName: "Bag", category: "Fashion", price: 2500, quantity: 3 }
    ]);
    console.log("Sample data inserted!");

    // Step 3.1: $match stage
    const matchResult = await Sale.aggregate([
      { $match: { category: "Electronics" } }
    ]);
    console.log("Match Result:", matchResult);

    // Step 3.2: $group stage
    const groupResult = await Sale.aggregate([
      {
        $group: {
          _id: "$category",
          totalRevenue: { $sum: { $multiply: ["$price", "$quantity"] } },
          productCount: { $sum: 1 }
        }
      }
    ]);
    console.log("Group Result:", groupResult);

    // Step 4.1: $project stage
    const projectResult = await Sale.aggregate([
      {
        $project: {
          productName: 1,
          totalAmount: { $multiply: ["$price", "$quantity"] }
        }
      }
    ]);
    console.log("Project Result:", projectResult);

    // Step 4.2: $sort stage
    const sortResult = await Sale.aggregate([
      {
        $project: {
          productName: 1,
          totalAmount: { $multiply: ["$price", "$quantity"] }
        }
      },
      { $sort: { totalAmount: -1 } }
    ]);
    console.log("Sort Result:", sortResult);

    // Step 5.1: Complete pipeline
    const pipelineResult = await Sale.aggregate([
      { $match: { category: "Electronics" } },
      {
        $group: {
          _id: "$category",
          totalRevenue: { $sum: { $multiply: ["$price", "$quantity"] } },
          productCount: { $sum: 1 }
        }
      },
      {
        $project: {
          category: "$_id",
          totalRevenue: 1,
          productCount: 1
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);
    console.log("Pipeline Result:", pipelineResult);

  } catch (err) {
    console.error("Error:", err);
  } finally {
    mongoose.connection.close();
  }
}

runDemo();