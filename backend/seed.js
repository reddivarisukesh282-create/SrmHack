const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");
const Task = require("./models/Task");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/medannotate";

const sampleTasks = [
  {
    title: "Chest X-Ray - Lung Tumor Detection",
    description: "Identify and draw bounding boxes around any visible tumors or suspicious masses in this chest X-ray. Label each region as 'tumor', 'lesion', or 'normal'.",
    imageUrl: "/uploads/sample-xray-chest.jpg",
    reward: "100000000000000000",
    rewardDisplay: "0.1 MATIC",
    status: "open",
    category: "xray",
    createdBy: "0x0000000000000000000000000000000000000000",
  },
  {
    title: "Brain MRI - Lesion Identification",
    description: "Annotate any visible lesions or abnormalities in this brain MRI scan. Use 'lesion' label for dark spots and 'inflammation' for swollen areas.",
    imageUrl: "/uploads/sample-mri-brain.jpg",
    reward: "150000000000000000",
    rewardDisplay: "0.15 MATIC",
    status: "open",
    category: "mri",
    createdBy: "0x0000000000000000000000000000000000000000",
  },
  {
    title: "Hand X-Ray - Fracture Detection",
    description: "Locate and annotate any bone fractures in this hand X-ray. Draw tight bounding boxes around fracture lines and label them as 'fracture'.",
    imageUrl: "/uploads/sample-xray-hand.jpg",
    reward: "80000000000000000",
    rewardDisplay: "0.08 MATIC",
    status: "open",
    category: "xray",
    createdBy: "0x0000000000000000000000000000000000000000",
  },
  {
    title: "Knee MRI - Joint Analysis",
    description: "Annotate areas of cartilage damage, inflammation, or bone abnormalities in this knee MRI. Use appropriate labels for each finding.",
    imageUrl: "/uploads/sample-mri-knee.jpg",
    reward: "120000000000000000",
    rewardDisplay: "0.12 MATIC",
    status: "open",
    category: "mri",
    createdBy: "0x0000000000000000000000000000000000000000",
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await Task.deleteMany({});
    await User.deleteMany({});
    console.log("🧹 Cleared existing data");

    // Create admin user
    await User.create({
      walletAddress: "0x0000000000000000000000000000000000000000",
      role: "admin",
    });

    // Create sample tasks
    await Task.insertMany(sampleTasks);
    console.log(`📋 Created ${sampleTasks.length} sample tasks`);

    console.log("✅ Seed complete!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed error:", err);
    process.exit(1);
  }
}

seed();
